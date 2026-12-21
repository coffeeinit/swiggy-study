import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { IMPRESSION_ACTIONS, SCREEN_NAME } from "../constants";

export const impressionCartSavingsFooterStrip = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    savingsText?: string,
    originalCartId?: number,
    cartId?: number,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.TOING_FOOTER_RTB_STRIP,
        context: JSON.stringify({ savingsText, originalCartId, cartId }),
    });
};

export const impressionSla = ({
    impressionEvent,
    sla,
    originalCartId,
    cartId,
    addressId,
}: {
    impressionEvent: AnalyticsContextValue["impressionEvent"];
    sla: string;
    originalCartId?: number;
    cartId?: number;
    addressId?: string;
}): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.TOING_IMPRESSION_SLA,
        context: JSON.stringify({ sla, originalCartId, addressId }),
        label: cartId,
    });
};
