import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { CartBannerAssetType } from "@swiggy-private/cart-types";

import { SCREEN_NAME, CLICK_ACTIONS, IMPRESSION_ACTIONS } from "../constants";

export interface CartPMMWidgetEventParams {
    /** rendering detail key that identifies which banner this is, e.g. mro_awareness_banner */
    widgetKey?: string;
    assetType?: CartBannerAssetType;
    assetLink?: string;
    ctaLink?: string;
    cappingKey?: string;
    cartId?: string;
    originalCartId?: string;
}

const buildCartPMMContext = (params: CartPMMWidgetEventParams): string =>
    JSON.stringify({
        widgetKey: params.widgetKey,
        assetType: params.assetType,
        assetLink: params.assetLink,
        ctaLink: params.ctaLink,
        cappingKey: params.cappingKey,
    });

const buildCartPMMExtraParams = (params: CartPMMWidgetEventParams): string =>
    JSON.stringify({
        cartId: params.cartId,
        originalCartId: params.originalCartId,
    });

export const impressionCartPMMWidget = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    params: CartPMMWidgetEventParams,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_CART_PMM,
        extraParams: buildCartPMMExtraParams(params),
        context: buildCartPMMContext(params),
    });
};

export const clickCartPMMWidget = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    params: CartPMMWidgetEventParams,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_CART_PMM,
        extraParams: buildCartPMMExtraParams(params),
        context: buildCartPMMContext(params),
    });
};
