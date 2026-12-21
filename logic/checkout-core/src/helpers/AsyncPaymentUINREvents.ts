/**
 * Centralised Async Payment UI New Relic events.
 *
 * Observability for the lazy `payment_main` chunk introduced by the
 * async-payment-UI change: chunk request/load latency, per-attempt load
 * failures, and terminal (retries-exhausted) failures per surface.
 *
 * All transient NR metrics for this rollout live here so they can be
 * removed in one shot once the release is stable. Pure observability:
 * nothing in this file changes rendering or control flow.
 */
import { NEWRELIC_TABLES } from "@checkout-core/constants/NewRelicTables";
import { recordNREvent } from "@checkout-core/newrelic";

export const ASYNC_PAYMENT_SURFACE = {
    /** the 25 lazy payment routes (PaymentRoutesLazy) */
    PAYMENT_ROUTES: "PAYMENT_ROUTES",
    /** food cart footer Turbo widget (TurboPaymentCartWrapperLazy) */
    TURBO_CART_WRAPPER: "TURBO_CART_WRAPPER",
    /** food cart footer payment widgets, e.g. B2C toggle (CartFooterPaymentWidgetsLazy) */
    CART_FOOTER_WIDGETS: "CART_FOOTER_WIDGETS",
    /** standalone /payments entry (Payment.tsx PaymentMain boundary) */
    PAYMENT_MAIN: "PAYMENT_MAIN",
    /** dineout cart Turbo widget (TurboPaymentLazy) */
    DINEOUT_TURBO: "DINEOUT_TURBO",
} as const;

export const ASYNC_PAYMENT_STATE = {
    /** loader invoked for the first time on this page (user is looking at a shimmer) */
    CHUNK_REQUESTED: "CHUNK_REQUESTED",
    /** chunk resolved; latencyMs = time from first request to resolve */
    CHUNK_LOADED: "CHUNK_LOADED",
    /** a single loader attempt rejected (retryLoadableFn will retry; `attempt` counts them) */
    CHUNK_ATTEMPT_FAILED: "CHUNK_ATTEMPT_FAILED",
    /** retries exhausted and the surface rendered its error fallback */
    CHUNK_LOAD_EXHAUSTED: "CHUNK_LOAD_EXHAUSTED",
} as const;

export type AsyncPaymentSurface = (typeof ASYNC_PAYMENT_SURFACE)[keyof typeof ASYNC_PAYMENT_SURFACE];
export type AsyncPaymentState = (typeof ASYNC_PAYMENT_STATE)[keyof typeof ASYNC_PAYMENT_STATE];

/** All instrumented surfaces load the same webpack chunk. */
const PAYMENT_MAIN_CHUNK = "payment_main";

const ERROR_BUCKET_MAP: Record<string, string> = {
    TypeError: "type_error",
    ReferenceError: "reference_error",
    SyntaxError: "syntax_error",
    RangeError: "range_error",
    ChunkLoadError: "chunk_load_error",
};

function getErrorBucket(error?: Error): string {
    const name = error?.name || "";
    return ERROR_BUCKET_MAP[name] ?? (name ? "other_named" : "unknown");
}

export function recordAsyncPaymentUIEvent(
    surface: AsyncPaymentSurface,
    state: AsyncPaymentState,
    extra?: Record<string, string | number>,
): void {
    // These calls run inside the lazy loader's then/catch, so a throw here would reject the load
    // even when the chunk arrived. Blaze's recordCustomEvent throws when navigator.connection is
    // null ("Cannot use 'in' operator to search for 'effectiveType' in null"), seen on mweb.
    try {
        recordNREvent({
            ...extra,
            eventType: NEWRELIC_TABLES.CHECKOUT_ASYNC_PAYMENT_UI,
            surface,
            state,
            chunk: PAYMENT_MAIN_CHUNK,
        });
    } catch {
        // Telemetry must never change whether the payment UI loads.
    }
}

interface SurfaceLoadTracker {
    requestedAt: number;
    attempts: number;
    loadedReported: boolean;
}

// Per-surface load state for the lifetime of the page. Ensures REQUESTED and
// LOADED fire at most once per surface (webpack resolves repeat import()s of
// an already-loaded chunk instantly, so re-emitting would just be noise),
// while failures are always emitted with an attempt counter.
const trackers = new Map<AsyncPaymentSurface, SurfaceLoadTracker>();

/**
 * Wraps a createLazyBoundary loader with chunk-health instrumentation.
 *
 * createLazyBoundary retries the loader via retryLoadableFn (3 attempts,
 * 200ms apart), so this wrapper sees one call per attempt: `attempt` on the
 * failure event tells transient (recovered on retry) from terminal
 * (attempt >= 3, after which React.lazy rethrows) apart in NRQL.
 */
export function withChunkLoadNR<T>(surface: AsyncPaymentSurface, loader: () => Promise<T>): () => Promise<T> {
    return () => {
        let tracker = trackers.get(surface);
        if (!tracker) {
            tracker = { requestedAt: Date.now(), attempts: 0, loadedReported: false };
            trackers.set(surface, tracker);
            recordAsyncPaymentUIEvent(surface, ASYNC_PAYMENT_STATE.CHUNK_REQUESTED);
        }
        const activeTracker = tracker;

        return loader()
            .then((module) => {
                if (!activeTracker.loadedReported) {
                    activeTracker.loadedReported = true;
                    recordAsyncPaymentUIEvent(surface, ASYNC_PAYMENT_STATE.CHUNK_LOADED, {
                        latencyMs: Date.now() - activeTracker.requestedAt,
                        attempt: activeTracker.attempts + 1,
                    });
                }
                return module;
            })
            .catch((error: Error) => {
                activeTracker.attempts += 1;
                recordAsyncPaymentUIEvent(surface, ASYNC_PAYMENT_STATE.CHUNK_ATTEMPT_FAILED, {
                    attempt: activeTracker.attempts,
                    errorBucket: getErrorBucket(error),
                    errorName: error?.name || "--",
                    errorMessage: (error?.message || "--").slice(0, 250),
                });
                throw error;
            });
    };
}

/**
 * Records the terminal failure for a surface (its error fallback rendered).
 * Call from the surface's error-fallback path; rendering is unchanged.
 */
export function recordChunkLoadExhausted(surface: AsyncPaymentSurface, error?: Error): void {
    const tracker = trackers.get(surface);
    recordAsyncPaymentUIEvent(surface, ASYNC_PAYMENT_STATE.CHUNK_LOAD_EXHAUSTED, {
        attempt: tracker?.attempts ?? 0,
        errorBucket: getErrorBucket(error),
        errorName: error?.name || "--",
        errorMessage: (error?.message || "--").slice(0, 250),
    });
}
