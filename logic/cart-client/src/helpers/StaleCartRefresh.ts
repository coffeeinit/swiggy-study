import { LocalStorage, Storage } from "@swiggy-private/core-ui";

import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { NEXT_STALE_CART_REFRESH_TIMESTAMP_KEY } from "@cart-client/constants/index";

/** Threshold above which a timestamp is already in milliseconds (Unix ms ~1e12). */
const MILLISECONDS_THRESHOLD = 1e12;

/** Maximum delay per setTimeout call (5 hours). Longer deadlines are chunked. */
export const MAX_STALE_CART_REFRESH_TIMEOUT_MS = 5 * 60 * 60 * 1000;

export const getNextStaleCartRefreshTimestamp = (
    cartResponse: ReviewedCart | MROReviewedCart | null,
): number | undefined => {
    return cartResponse?.data?.next_stale_cart_refresh_timestamp;
};

export const isValidStaleCartRefreshTimestamp = (value: number | null | undefined): value is number => {
    return typeof value === "number" && Number.isFinite(value) && !Number.isNaN(value);
};

/**
 * BE sends Unix seconds; Date.now() is ms. Convert seconds → ms for store/compare.
 * Values already in ms (e.g. legacy sessionStorage) are left unchanged.
 */
export const toStaleCartRefreshTimestampMs = (timestamp: number): number => {
    return timestamp < MILLISECONDS_THRESHOLD ? timestamp * 1000 : timestamp;
};

export const clearStoredNextStaleCartRefreshTimestamp = (): void => {
    Storage.removeItem(NEXT_STALE_CART_REFRESH_TIMESTAMP_KEY);
    // Drop legacy localStorage copy from before sessionStorage migration.
    LocalStorage.removeItem(NEXT_STALE_CART_REFRESH_TIMESTAMP_KEY);
};

/** Persists BE timestamp as ms; clears stored key when missing/invalid (fail-safe: no forced refresh). */
export const persistNextStaleCartRefreshTimestamp = (cartResponse: ReviewedCart | null): void => {
    const timestamp = getNextStaleCartRefreshTimestamp(cartResponse);
    if (!isValidStaleCartRefreshTimestamp(timestamp)) {
        clearStoredNextStaleCartRefreshTimestamp();
        return;
    }
    Storage.setItem(NEXT_STALE_CART_REFRESH_TIMESTAMP_KEY, toStaleCartRefreshTimestampMs(timestamp));
};

export const readStoredNextStaleCartRefreshTimestamp = (): number | undefined => {
    const storedRefreshTimestamp = Storage.getItem<number | null>(NEXT_STALE_CART_REFRESH_TIMESTAMP_KEY, null);
    if (!isValidStaleCartRefreshTimestamp(storedRefreshTimestamp)) {
        return undefined;
    }
    return toStaleCartRefreshTimestampMs(storedRefreshTimestamp);
};

/** Sync sessionStorage after a successful update-cart: clear on empty, else persist BE's next threshold. */
export const syncStaleCartRefreshTimestampFromUpdateCartResponse = (
    cartResponse: ReviewedCart | MROReviewedCart | null,
    isEmptyCart: boolean,
): void => {
    if (isEmptyCart) {
        clearStoredNextStaleCartRefreshTimestamp();
        return;
    }
    persistNextStaleCartRefreshTimestamp(cartResponse as ReviewedCart | null);
};

/** Milliseconds until the refresh threshold; 0 when already elapsed. */
export const getStaleCartRefreshDelayMs = (
    targetTimestampMs: number,
    currentTimestampMs: number = Date.now(),
): number => {
    return Math.max(0, targetTimestampMs - currentTimestampMs);
};

/** Splits a remaining delay into a single setTimeout tick, chunking when above 5 hours. */
export const getStaleCartRefreshTimeoutChunkMs = (
    remainingDelayMs: number,
): { timeoutDelayMs: number; shouldRearm: boolean } => {
    const timeoutDelayMs = Math.min(remainingDelayMs, MAX_STALE_CART_REFRESH_TIMEOUT_MS);
    return {
        timeoutDelayMs,
        shouldRearm: timeoutDelayMs < remainingDelayMs,
    };
};
