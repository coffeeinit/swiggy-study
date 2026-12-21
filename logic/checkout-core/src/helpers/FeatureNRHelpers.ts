import { NEWRELIC_TABLES } from "@checkout-core/constants/NewRelicTables";
import { recordNREvent } from "@checkout-core/newrelic";

/** `type` is the event name. Other fields must be string or number so New Relic can store them. */
export const recordNREventInstrumentLinking = (
    payload: { type: string } & Record<string, string | number | undefined>,
): void => {
    recordNREvent({
        eventType: NEWRELIC_TABLES.PAYMENT_OFFERS_INSTRUMENT_LINKING,
        ...payload,
    });
};

export function buildNRErrorExtra(error: unknown): Record<string, string> {
    return {
        errorName: error instanceof Error ? error.name : "unknown",
        errorMessage: error instanceof Error ? error.message : String(error),
    };
}

export function buildNRLatencyMs(startMs: number): number {
    return Date.now() - startMs;
}

/** Failure payload reused across bridge / hydrate / prefetch catch sites. */
export function buildNRFailureAttrs(error: unknown, startMs?: number): Record<string, string> {
    return {
        ...(startMs != null ? { latencyMs: String(buildNRLatencyMs(startMs)) } : {}),
        ...buildNRErrorExtra(error),
    };
}
