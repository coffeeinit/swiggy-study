/**
 * Centralised DO food cross-poll (coupon cart cross-sell) New Relic events.
 *
 * Transient opex on do_food_cross_poll_cart for Dineout voucher on food cart — removable in one file once stable.
 */
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";
import { BOOLEAN_AS_STRING } from "@swiggy-private/cart-types";

export const DO_FOOD_CROSS_POLL_WIDGET_IMPRESSION = "do_food_cross_poll_widget_impression" as const;

export const recordDoFoodCrossPollWidgetVisibility = (params: {
    visible: boolean;
    cartId?: string;
    offerId?: string;
}): void => {
    const widgetVisible = params.visible ? BOOLEAN_AS_STRING.TRUE : BOOLEAN_AS_STRING.FALSE;

    recordNREvent({
        eventType: NEWRELIC_TABLES.DO_FOOD_CROSS_POLL_CART,
        state: DO_FOOD_CROSS_POLL_WIDGET_IMPRESSION,
        doFoodCrossPollWidgetVisible: widgetVisible,
        cartId: String(params.cartId ?? ""),
        offerId: String(params.offerId ?? ""),
    });
};