/* eslint-disable @typescript-eslint/naming-convention */
import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

import { SCREEN_NAME, CLICK_ACTIONS, IMPRESSION_ACTIONS } from "../constants";

export enum CouponCartCrossSellCtaAction {
    ADD = "add",
    ADDED = "added",
}

type CartIdsContext = {
    parent_cart_id: string;
    original_cart_id: string;
    cart_id: string;
};

const buildCartIdsContext = (params: {
    cartId: string;
    originalCartId: string;
}): CartIdsContext => ({
    parent_cart_id: params.cartId,
    original_cart_id: params.originalCartId,
    cart_id: params.cartId,
});

/** Formats BE rupee `base_price` as `rs. <XX>` for analytics. */
export const formatCouponAmountSlashed = (basePrice?: string): string => {
    if (isEmpty(basePrice)) return "";
    const rupees = Number(basePrice);
    if (!Number.isFinite(rupees)) return "";
    return `rs. ${rupees}`;
};

export const impressionCartVoucherWidget = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    params: {
        cartId: string;
        originalCartId: string;
        buttonState: string;
        titleText?: string;
    },
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_CART_VOUCHER_WIDGET,
        context: JSON.stringify({
            ...buildCartIdsContext(params),
            button_state: params.buttonState,
        }),
        extraParams: JSON.stringify({ text: params.titleText ?? "" }),
    });
};

export const clickCartVoucherAdditionCta = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    params: {
        cartId: string;
        originalCartId: string;
        ctaAction: string;
        basePrice?: string;
        titleText?: string;
    },
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_CART_VOUCHER_ADDITION_CTA,
        context: JSON.stringify({
            ...buildCartIdsContext(params),
            cta_action: params.ctaAction,
            coupon_amount_slashed: formatCouponAmountSlashed(params.basePrice),
        }),
        extraParams: JSON.stringify({ text: params.titleText ?? "" }),
    });
};

export const impressionVoucherUnlockedPopup = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    params: {
        cartId: string;
        originalCartId: string;
        titleText?: string;
    },
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_VOUCHER_UNLOCKED_POPUP,
        context: JSON.stringify(buildCartIdsContext(params)),
        extraParams: JSON.stringify({ text: params.titleText ?? "" }),
    });
};

export const clickVoucherUnlockedPopupCta = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    params: {
        cartId: string;
        originalCartId: string;
        titleText?: string;
    },
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_VOUCHER_UNLOCKED_POPUP_CTA,
        context: JSON.stringify(buildCartIdsContext(params)),
        extraParams: JSON.stringify({ text: params.titleText ?? "" }),
    });
};

/** Close sends empty context object; no extraParams (matches EmptyCart empty-payload pattern). */
export const clickVoucherUnlockedPopupClose = (
    clickEvent: AnalyticsContextValue["clickEvent"],
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_VOUCHER_UNLOCKED_POPUP_CLOSE,
        context: JSON.stringify({}),
    });
};
