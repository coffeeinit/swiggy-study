// interfaces
import { AnalyticsEventPayload } from "@swiggy-private/analytics";
import { AnalyticsContextValue } from "@checkout-core/contexts/AnalyticsContext";

/**
 * Extra params added to every analytics event, e.g. partner attribution (`tenant_id`,
 * `referrer_id`) for an order that started outside Swiggy. Read on each event, so they can start
 * or stop while the flow is open. Return {} for none.
 */
export type GetHostAnalyticsExtraParams = () => Record<string, string>;

const readHostExtraParams = (getHostExtraParams?: GetHostAnalyticsExtraParams): Record<string, string> => {
    try {
        const params = getHostExtraParams?.();
        // The callback comes from another repo, so the `Record<string, string>` type is not enforced
        // at runtime. An array would otherwise add its indexes (`{"0": ...}`) to every event.
        return params && typeof params === "object" && !Array.isArray(params) ? params : {};
    } catch (e) {
        // A failing host callback must never drop an analytics event.
        return {};
    }
};

/**
 * Merges host extra params into an event's `extraParams` JSON string. Keys the event sets win,
 * and an event whose `extraParams` is not a JSON object is left unchanged.
 */
export const mergeHostExtraParams = (
    extraParams: string | undefined,
    hostExtraParams: Record<string, string>,
): string | undefined => {
    if (Object.keys(hostExtraParams).length === 0) {
        return extraParams;
    }

    if (!extraParams) {
        try {
            return JSON.stringify(hostExtraParams);
        } catch (e) {
            // Host values that cannot be serialized must never drop the event.
            return extraParams;
        }
    }

    try {
        const parsed: unknown = JSON.parse(extraParams);

        if (parsed != null && typeof parsed === "object" && !Array.isArray(parsed)) {
            return JSON.stringify({ ...hostExtraParams, ...parsed });
        }
    } catch (e) {
        // Not JSON; keep the event's value as it is.
    }

    return extraParams;
};

/** Wraps analytics so every click, impression and screen view carries the extra params. */
export const withHostExtraParams = (
    analytics: AnalyticsContextValue,
    getHostExtraParams?: GetHostAnalyticsExtraParams,
): AnalyticsContextValue => {
    if (!getHostExtraParams) {
        return analytics;
    }

    const withParams = (payload: AnalyticsEventPayload): AnalyticsEventPayload => {
        const extraParams = mergeHostExtraParams(payload.extraParams, readHostExtraParams(getHostExtraParams));

        return extraParams === payload.extraParams ? payload : { ...payload, extraParams };
    };

    return {
        clickEvent: (payload) => analytics.clickEvent(withParams(payload)),
        impressionEvent: (payload) => analytics.impressionEvent(withParams(payload)),
        screenViewEvent: (payload) => analytics.screenViewEvent(withParams(payload)),
    };
};
