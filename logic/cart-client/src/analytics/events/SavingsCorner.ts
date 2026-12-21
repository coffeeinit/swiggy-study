import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { SCREEN_NAME, IMPRESSION_ACTIONS, CLICK_ACTIONS } from "../constants";
import { CouponsAnalyticsExtraContext, CouponsAnalyticsExtraParams } from "@cart-client/interfaces/Coupon";

type ContextData = CouponsAnalyticsExtraParams &
    CouponsAnalyticsExtraContext & {
        headerString?: string;
        subHeadString?: string;
        couponType?: string;
        offerId?: string;
        CTA?: string;
        // eslint-disable-next-line @typescript-eslint/naming-convention
        restaurant_name?: string;
        // eslint-disable-next-line @typescript-eslint/naming-convention
        coupon_code?: string;
        // eslint-disable-next-line @typescript-eslint/naming-convention
        coupon_applied?: "Y" | "N";
    };

export const impressionSavingsCornerLineItem = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    cartId: number | string,
    data: ContextData,
    extraParams: CouponsAnalyticsExtraParams = {},
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_SAVINGS_CORNER_EXTRA_SAVINGS,
        extraParams: JSON.stringify({ cartId, ...(extraParams ?? {}) }),
        context: JSON.stringify({ ...(data ?? {}) }),
    });
};

export const impressionSavingsCornerHabitRewardUnlock = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    cartId: number | string,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    data: { habit_form_title?: string; habit_form_subtitle?: string },
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_SAVINGS_CORNER_HABIT_UNLOCK,
        extraParams: JSON.stringify({ cartId }),
        context: JSON.stringify(data),
    });
};

export const clickSavingsCornerHabitViewReward = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    cartId: number | string,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_SAVINGS_CORNER_HABIT_VIEW_REWARD,
        extraParams: JSON.stringify({ cartId }),
    });
};

export const impressionDualApplicationCapability = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    cartId: number | string,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_DUAL_APPLICATION_CAPABILITY,
        extraParams: JSON.stringify({ cartId }),
    });
};

export const impressionGeneralCashUsed = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    cartId: number | string,
    text: string,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_GENERAL_CASH_USED,
        context: JSON.stringify({ text }),
        extraParams: JSON.stringify({ cartId }),
    });
};

export interface FreeCashCartIds {
    cartId: number | string;
    originalCartId?: number | string;
    // parent cart id in MRO
    parentCartId?: number | string;
}

interface FreeCashEventArgs extends FreeCashCartIds {
    offerId?: string;
}

interface FreeCashApplyEventArgs extends FreeCashEventArgs {
    ctaText?: string;
}

// x-cart-type is added to every event by the analytics config
const getFreeCashExtraParams = ({ cartId, originalCartId, parentCartId }: FreeCashCartIds): string =>
    JSON.stringify({ parentCartId, originalCartId, cartId });

export const clickFreeCashApply = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    { offerId, ctaText, ...cartIds }: FreeCashApplyEventArgs,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_FREE_CASH_APPLY,
        context: JSON.stringify({ offerId, CTA: ctaText }),
        extraParams: getFreeCashExtraParams(cartIds),
    });
};

export const clickFreeCashRemove = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    { offerId, ...cartIds }: FreeCashEventArgs,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_FREE_CASH_REMOVE,
        context: JSON.stringify({ offerId }),
        extraParams: getFreeCashExtraParams(cartIds),
    });
};