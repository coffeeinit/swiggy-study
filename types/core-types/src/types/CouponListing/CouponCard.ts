import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export enum BUSINESS_LINES {
    GIFTING = "GIFTING",
    INSTAMART = "INSTAMART",
    FOOD = "FOOD",
}

export interface CouponTimerPayload {
    isTimer: boolean;
    timerValue: string;
}

export enum COUPON_GROUP_TYPES {
    MORE_OFFERS = "COUPON_SECTION_TYPE_MORE_OFFERS",
    PAYMENT_OFFERS = "COUPON_SECTION_TYPE_PAYMENT_OFFERS",
    BEST_COUPON = "COUPON_SECTION_TYPE_BEST_COUPONS",
    GREAT_DEALS = "COUPON_SECTION_TYPE_GREAT_DEALS",
    APPLIED_OFFERS = "COUPON_SECTION_TYPE_APPLIED_OFFERS",
    RECOMMENDED_OFFERS = "COUPON_SECTION_TYPE_RECOMMENDED_OFFERS",
}

export enum COUPON_CTA_TYPES {
    APPLY = "APPLY",
    REMOVE = "REMOVE",
    LINK_AND_APPLY = "LINK_AND_APPLY",
}

export interface CouponLinkingInfoHalfCard {
    heading?: string;
}

/** Sent with LINK_AND_APPLY coupons; drives the payment-client linking SDK */
export interface CouponLinkingInfo {
    /** Payment codes, e.g. ["AmazonPay", "AmazonPayLater"] */
    paymentMethodList: string[];
    /** Card BINs for Juspay, package names / schemes for UPIIntent */
    paymentIdentifier?: string[];
    infoHalfCard?: CouponLinkingInfoHalfCard;
}

/** A LINK_AND_APPLY tap waiting for the linking SDK result */
export interface CouponLinkingSession {
    couponCode: string;
    linkingInfo: CouponLinkingInfo;
    /** MRO child id captured when the user taps. Apply uses this, not the live route id. */
    restaurantId?: string;
}

export interface CouponCardImpressionPayload {
    offerId?: string;
    isApplicable?: boolean;
    couponCode?: string;
    couponName?: string;
    timerPayload?: CouponTimerPayload;
    couponType?: string;
    section?: string;
    description?: string;
    type?: COUPON_GROUP_TYPES;
    isSelected?: boolean;
    isApplied?: boolean;
    applicabletype?: BUSINESS_LINES;
    /** 1-based place in the visible listing, e.g. "5/32". */
    position?: string;
    /** paymentMethodList from the coupon response, joined with ",". */
    paymentMethodList?: string;
    /** paymentIdentifier from the coupon response, joined with ",". */
    paymentIdentifier?: string;
}

export interface RibbonUIMetaData {
    asset: {
        icon: string;
        height: number;
        width: number;
    };
    backgroundColor: string;
    textColor: keyof IColors;
}

export enum CouponTagIdentifiers {
    IPL_SUPER_SIX_OFFER = "SUPER_SIX_OFFER",
}

export interface IAppliedCouponCodes {
    businessLine: string;
    code: string;
}
