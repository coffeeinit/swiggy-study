import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { IMPRESSION_ACTIONS, SCREEN_NAME } from "../constants";

export const impressionToingLootDeals = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    context: string,
    label?: string,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_TOING_LOOT_DEALS,
        context,
        label,
    });
};
