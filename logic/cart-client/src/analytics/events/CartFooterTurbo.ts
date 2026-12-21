/* eslint-disable @typescript-eslint/naming-convention -- analytics context keys are snake_case contract fields */
import { AnalyticsContextValue } from "@swiggy-private/analytics";
import { CLICK_ACTIONS, IMPRESSION_ACTIONS, LABEL_NAME, SCREEN_NAME } from "../constants";

interface TurboStripCalloutAnalyticsParams {
    bannerId: string;
    calloutText: string;
    cartId: string;
    originalCartId: string;
}

export const onClickTurboStrip = (
    isNewBanner: boolean,
    bannerId: string,
    stripMsg: string,
    clickEvent: AnalyticsContextValue["clickEvent"],
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_TURBO_STRIP,
        context: JSON.stringify({ bannerId, isNewBanner }),
        label: stripMsg,
    });
};

export interface TurboStripImpressionEventParams {
    isNewBanner: boolean;
    bannerId: string;
    stripMsg: string;
    notVisibleReason?: string;
    cartId?: string;
    originalCartId?: string;
    ppm?: string;
}

export const onImpressionTurboStrip = (
    params: TurboStripImpressionEventParams,
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {
    const { isNewBanner, bannerId, stripMsg, notVisibleReason, cartId, originalCartId, ppm } = params;
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_TURBO_STRIP,
        context: JSON.stringify({
            banner_id: bannerId,
            isNewBanner,
            cod_strip_not_visible_reason: notVisibleReason,
            ppm,
        }),
        label: stripMsg,
        extraParams: JSON.stringify({
            cart_id: cartId,
            original_cart_id: originalCartId,
        }),
    });
};

export const onImpressionCodStripNotVisible = (
    notVisibleReason: string,
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_COD_STRIP_NOT_VISIBLE,
        context: JSON.stringify({ not_visible_reason: notVisibleReason }),
    });
};

export const onImpressionTurboStripCalloutNudge = (
    params: TurboStripCalloutAnalyticsParams,
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {

    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_SWITCH_ONLINE_PAY_INFO_NUDGE,
        context: JSON.stringify({ banner_id: params.bannerId }),
        extraParams: JSON.stringify({
            cart_id: params.cartId,
            original_cart_id: params.originalCartId,
        }),
    });
};

export const onClickTurboStripCalloutInfo = (
    params: TurboStripCalloutAnalyticsParams,
    clickEvent: AnalyticsContextValue["clickEvent"],
): void => {
    const extraParams = JSON.stringify({
        cart_id: params.cartId,
        original_cart_id: params.originalCartId,
    });

    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_SWITCH_ONLINE_PAY_INFO_TOOLTIP,
        context: JSON.stringify({ banner_id: params.bannerId }),
        extraParams,
    });
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_COD_TOOLTIP,
        context: JSON.stringify({ text: params.calloutText }),
        extraParams,
    });
};

export const onImpressionCodTooltip = (
    params: TurboStripCalloutAnalyticsParams,
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {

    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_COD_TOOLTIP,
        context: JSON.stringify({ text: params.calloutText }),
        extraParams: JSON.stringify({
            cart_id: params.cartId,
            original_cart_id: params.originalCartId,
        }),
    });
};

export const onDismissTurboStripCallout = (
    params: TurboStripCalloutAnalyticsParams,
    clickEvent: AnalyticsContextValue["clickEvent"],
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_SWITCH_ONLINE_PAY_INFO_NUDGE_DISMISS,
        context: JSON.stringify({ banner_id: params.bannerId }),
        extraParams: JSON.stringify({
            cart_id: params.cartId,
            original_cart_id: params.originalCartId,
        }),
    });
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_COD_TOOLTIP_NUDGE_DISMISS,
        context: JSON.stringify({ text: params.calloutText }),
        extraParams: JSON.stringify({
            cart_id: params.cartId,
            original_cart_id: params.originalCartId,
        }),
    });
};

export const onImpressionTurboTooltip = (
    campaignId: string,
    stripMsg = "",
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {
    impressionEvent({
        label: LABEL_NAME.TURBO_WIDGET_TOOLTIP,
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_TOOLTIP,
        context: JSON.stringify({ campaignId, stripMsg }),
    });
};

export const onClickTurboTooltipClose = (
    campaignId: string,
    stripMsg = "",
    clickEvent: AnalyticsContextValue["clickEvent"],
): void => {
    clickEvent({
        label: LABEL_NAME.TURBO_WIDGET_TOOLTIP_CROSS,
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_TOOLTIP_CLOSE,
        context: JSON.stringify({ campaignId, stripMsg }),
    });
};
