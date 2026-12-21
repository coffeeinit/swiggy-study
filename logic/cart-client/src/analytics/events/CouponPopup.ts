/* eslint-disable @typescript-eslint/naming-convention */
import { DelightPopupImpressionContextData, TDSuccessCardType } from "@swiggy-private/cart-types";
import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { SCREEN_NAME, IMPRESSION_ACTIONS, CLICK_ACTIONS } from "../constants";
import { DEAL_RUSH_GROUP_TAG_ID } from "@cart-client/constants/index";

export type IImpressionDelightPopupContextData = DelightPopupImpressionContextData;

type ContextData = { headerString?: string; subHeadString?: string; couponType?: string };

type DelightPopupContextData = {
    category?: {
        PH?: string;
        offer_applied?: string;
    };
    cardType?: string;
    msg?: string;
    savings?: string;
    cashbackPercentage?: number;
    addressId?: string;
    cartId?: string;
};

const buildDelightPopupContext = ({
    isPHCallout = false,
    isDealRush = false,
    isLootDeal = false,
    cardType = "",
    msg = "",
    savings,
    cashbackPercentage,
    addressId = "",
    cartId = "",
}: IImpressionDelightPopupContextData = {}): string | undefined => {
    const contextData: DelightPopupContextData = {
        ...(addressId && { addressId }),
        ...(cartId && { cartId }),
        ...(savings && { savings }),
        ...(cashbackPercentage !== undefined && { cashbackPercentage }),
    };
    contextData.cardType = cardType;
    if (isPHCallout) {
        contextData.category = { ...contextData.category, PH: "true" };
    }

    if (isDealRush) {
        contextData.category = { ...contextData.category, offer_applied: DEAL_RUSH_GROUP_TAG_ID };
    }

    if (isLootDeal) {
        contextData.msg = msg;
        contextData.addressId = addressId;
        contextData.cartId = cartId;
    }

    if (msg && cardType === TDSuccessCardType.OFFER_CARD_TYPE_OPT_IN_REWARD_OFFER) {
        contextData.msg = msg;
    }

    return Object.keys(contextData).length > 0 ? JSON.stringify(contextData) : undefined;
};

export const impressionAutoApplyCouponPopupEvent = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_AUTO_APPLIED_COUPON_POPUP,
    });
};

export const impressionOffercashSuccessPopupEvent = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    isPHCallout = false,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_OFFERCASH_COUPON_SUCCESS_POPUP,
        context: (isPHCallout && JSON.stringify({ category: { PH: "true" } })) || undefined,
    });
};

export const impressionDelightPopupEvent = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    contextData: IImpressionDelightPopupContextData,
    originalCartId?: string,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_OFFERCASH_DELIGHT_POPUP,
        context: buildDelightPopupContext(contextData),
        ...(contextData.isLootDeal && originalCartId ? { label: originalCartId } : {}),
    });
};

export const clickCloseDelightPopupEvent = (
    clickEvent: AnalyticsContextValue["clickEvent"],
    contextData: IImpressionDelightPopupContextData = {},
    originalCartId?: string,
): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_CLOSE_DELIGHT_POPUP,
        context: buildDelightPopupContext(contextData),
        ...(contextData.isLootDeal && originalCartId ? { label: originalCartId } : {}),
    });
};

export const impressionMoreOffersStrip = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    data: ContextData,
): void => {
    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_MORE_OFFERS_STRIP,
        context: JSON.stringify(data),
    });
};

export const clickMoreOffersStripEvent = (clickEvent: AnalyticsContextValue["clickEvent"]): void => {
    clickEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: CLICK_ACTIONS.CLICK_MORE_OFFERS_STRIP,
    });
};
