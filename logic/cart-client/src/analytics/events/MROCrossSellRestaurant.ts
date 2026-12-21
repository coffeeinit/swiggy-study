/* eslint-disable @typescript-eslint/naming-convention -- analytics context keys are snake_case contract fields */
import { AnalyticsContextValue } from "@swiggy-private/checkout-core";

import { SCREEN_NAME, CLICK_ACTIONS, IMPRESSION_ACTIONS } from "../constants";

export interface MROCrossSellAnalyticsParams {
    parentCartId?: string | number;
    originalCartId?: string | number;
    cartId?: string | number;
    errorReason?: string;
    cartType: string;
    restaurantId?: string | number;
    itemId?: string | number;
}

const buildContext = (params: MROCrossSellAnalyticsParams): Record<string, unknown> => ({
    parent_cart_id: params.parentCartId ?? "",
    original_cart_id: params.originalCartId ?? "",
    cart_id: params.cartId ?? "",
    error_reason: params.errorReason ?? "",
    cart_type: params.cartType,
    restaurant_id: params.restaurantId ?? "",
    item_id: params.itemId ?? "",
});

export const impressionMROCrossSellWidget = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    params: MROCrossSellAnalyticsParams,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_MRO_CROSS_SELL_WIDGET,
        context: JSON.stringify(buildContext(params)),
    });
};

export const clickMROCrossSellItemAdd = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    params: MROCrossSellAnalyticsParams,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_MRO_CROSS_SELL_ITEM_ADD,
        context: JSON.stringify(buildContext(params)),
    });
};
