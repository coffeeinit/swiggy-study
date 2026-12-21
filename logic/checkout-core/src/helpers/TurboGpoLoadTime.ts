import Blaze from "@swiggy-private/blaze.js";

import { BLAZE_EVENTS } from "@checkout-core/constants/Metrics";

let turboLoadStartAtMs: number | null = null;
let turboGpoStartAtMs: number | null = null;
let turboGpoEndAtMs: number | null = null;

const getNowMs = (): number => {
    if (typeof performance !== "undefined" && typeof performance.now === "function") {
        return performance.now();
    }

    return Date.now();
};

const getRoundedDurationMs = (startAtMs: number | null, endAtMs: number | null): number | undefined => {
    if (startAtMs == null || endAtMs == null) {
        return undefined;
    }

    return Math.max(0, Math.round(endAtMs - startAtMs));
};

/** Blaze ignores recordStart while a mark is open, so drop any previous start first. */
export const startTurboGpoLoadMark = (): void => {
    try {
        turboLoadStartAtMs = getNowMs();
        turboGpoStartAtMs = null;
        turboGpoEndAtMs = null;
        Blaze.clearCustomTiming(BLAZE_EVENTS.RECORD_TURBO_GPO_LOAD_TIME);
        Blaze.recordStart(BLAZE_EVENTS.RECORD_TURBO_GPO_LOAD_TIME);
    } catch {
        //no-op
    }
};

export const markTurboGpoStart = (): void => {
    try {
        turboGpoStartAtMs = getNowMs();
    } catch {
        //no-op
    }
};

export const markTurboGpoEnd = (): void => {
    try {
        turboGpoEndAtMs = getNowMs();
    } catch {
        //no-op
    }
};

export const endTurboGpoLoadMark = (paymentMethod = ""): void => {
    try {
        const turboLoadEndAtMs = getNowMs();
        const preGpoMs = getRoundedDurationMs(turboLoadStartAtMs, turboGpoStartAtMs);
        const gpoMs = getRoundedDurationMs(turboGpoStartAtMs, turboGpoEndAtMs);
        const postGpoMs = getRoundedDurationMs(turboGpoEndAtMs, turboLoadEndAtMs);
        Blaze.recordEnd(BLAZE_EVENTS.RECORD_TURBO_GPO_LOAD_TIME, {
            paymentMethod,
            ...(preGpoMs !== undefined && { preGpoMs }),
            ...(gpoMs !== undefined && { gpoMs }),
            ...(postGpoMs !== undefined && { postGpoMs }),
        });
    } catch {
        //no-op
    }
};
