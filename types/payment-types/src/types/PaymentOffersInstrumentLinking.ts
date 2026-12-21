import { PAYMENT_CODES } from "./Payment";
import { PAYLATER_TYPES } from "./PayLater";

/**
 * Payment codes the linking SDK understands. Values come from `PAYMENT_CODES` / `PAYLATER_TYPES`.
 */
export const LinkPaymentCode = {
    AMAZON_PAY_LATER: PAYMENT_CODES.AMAZONPAYLATER,
    AMAZON_PAY: PAYMENT_CODES.AMAZONPAY,
    AMAZON_PAY_WEB: PAYMENT_CODES.AMAZONPAYWEB,
    UPI_INTENT: PAYMENT_CODES.UPIINTENT,
    APPLE_PAY: PAYMENT_CODES.APPLE_PAY,
    CRED: PAYMENT_CODES.CRED,
    JUSPAY: PAYMENT_CODES.JUSPAY,
    PHONEPE: PAYMENT_CODES.PHONEPE,
    MOBIKWIK: PAYMENT_CODES.MOBIKWIK,
    LAZYPAY: PAYLATER_TYPES.LAZYPAY,
} as const;

export type LinkPaymentCode = (typeof LinkPaymentCode)[keyof typeof LinkPaymentCode];

export enum LinkStatus {
    /** Instrument is linked. Host should apply the coupon. */
    LINKED_COUPON_APPLICABLE = "LINKED_COUPON_APPLICABLE",
    /** Instrument is not linked, but the host should still apply the coupon. */
    NOT_LINKED_COUPON_APPLICABLE = "NOT_LINKED_COUPON_APPLICABLE",
    /** Instrument is not linked. Host should not apply the coupon. */
    NOT_LINKED_COUPON_UNAPPLICABLE = "NOT_LINKED_COUPON_UNAPPLICABLE",
}

export enum LinkFailureReason {
    /** Aborted by user */
    USER_ABORTED = "USER_ABORTED",
    /** Aborted by backend error */
    ABORTED_BY_BACKEND_ERROR = "ABORTED_BY_BACKEND_ERROR",
    /** Aborted by Native Bridge error **/
    ABORTED_BY_NATIVE_BRIDGE_ERROR = "ABORTED_BY_NATIVE_BRIDGE_ERROR",
    /** UPI app not installed, or Cred / Apple Pay not available on the device */
    APP_SDK_NOT_AVAILABLE = "APP_SDK_NOT_AVAILABLE",
    /** No known payment code */
    UNKNOWN_PAYMENT_METHOD = "UNKNOWN_PAYMENT_METHOD",
    /** DOM element not found */
    DOM_ELEMENT_NOT_FOUND = "DOM_ELEMENT_NOT_FOUND",
    /** Unknown error */
    UNKNOWN_ERROR = "UNKNOWN_ERROR",
}

export interface LinkingResult {
    linkStatus: LinkStatus;
    /** Present when linking did not finish, including when the coupon is still applicable */
    failureReason?: LinkFailureReason;
    /** Free-form data for the host */
    payload?: Record<string, string | number | string[]>;
}

/** `paymentCode` is one of `LinkPaymentCode` for known codes, else the first requested code */
export type OnLinkingComplete = (paymentCode: string, result: LinkingResult) => void;

/** Maps 1:1 to coupon `linkingInfo` from fetch-coupons */
export interface PaymentOffersInstrumentLinkingRequest {
    uniqueId: string;
    /** `linkingInfo.paymentMethodList`. Codes outside `LinkPaymentCode` are not linked. */
    paymentCodes: string[];
    /** `linkingInfo.paymentIdentifier`: card BINs for Juspay, package names / schemes for UPIIntent */
    paymentIdentifiers?: string[];
    /** `linkingInfo.infoHalfCard.heading` */
    heading?: string;
    /** Coupon the host is linking. Used by linking analytics. */
    couponCode?: string;
}

export interface PaymentOffersInstrumentLinkingProps {
    /** Id of a host-owned DOM node; every linking half card is portalled inside it */
    linkingContainerRootId: string;
    /** A new object starts a linking session. After `onLinkingComplete`, pass `undefined` or omit this prop. */
    request?: PaymentOffersInstrumentLinkingRequest;
    onLinkingComplete: OnLinkingComplete;
    /**
     * When false, UPI / Cred / Apple Pay not found on the device blocks the coupon and the SDK shows a crouton.
     * When true, the SDK returns NOT_LINKED_COUPON_APPLICABLE and the host may still apply the coupon.
     */
    allowCouponFallbackForUavailableClientInstruments?: boolean;
    /**
     * When true, a request with no known payment code returns NOT_LINKED_COUPON_APPLICABLE so the host can apply the coupon.
     * When false, the same request returns NOT_LINKED_COUPON_UNAPPLICABLE.
     */
    allowCouponLinkingInCaseOfUnknownMethods?: boolean;
    /**
     * `cart_total_shown_to_coupon` from the update-cart response.
     * Failure half card shows "PAYMENT OF ₹{amount}" when this is set.
     */
    cartTotal?: number;
    /**
     * Analytics category for linking events.
     * The linking hook defaults this to `food-apply-coupon` when omitted.
     */
    screenName?: string;
}

export interface ClientInstrumentEligibilityParams {
    paymentCode: string;
    paymentIdentifiers?: string[];
}

export interface ClientInstrumentEligibility {
    /** false when the device cannot verify this instrument and the backend must decide */
    isClientVerifiable: boolean;
    isEligible: boolean;
    /** Present only when `isEligible` is false */
    failureReason?: LinkFailureReason;
}

export enum LinkFlowType {
    UNKNOWN = "UNKNOWN",
    CLIENT_CHECK = "CLIENT_CHECK",
    CARD = "CARD",
    AMAZON_SDK = "AMAZON_SDK",
    WALLET_OTP = "WALLET_OTP",
    PAY_LATER_OTP = "PAY_LATER_OTP",
}

export enum LinkingStep {
    IDLE = "IDLE",
    EVALUATING = "EVALUATING",
    INSTRUMENT_LIST = "INSTRUMENT_LIST",
    NATIVE_LINKING = "NATIVE_LINKING",
    CARD_FORM = "CARD_FORM",
    MOBILE_NUMBER = "MOBILE_NUMBER",
    OTP_VERIFY = "OTP_VERIFY",
    FAILED = "FAILED",
}

// GET /api/v3/fetch-coupon-linking-instrument
export enum LinkingInstrumentListType {
    ELIGIBLE = "ELIGIBLE_METHODS",
    INELIGIBLE = "INELIGIBLE_METHODS",
}

export interface LinkingInstrument {
    text: string;
    subtext?: string;
    /** Cloudinary id or absolute url */
    icon?: string;
    paymentMethod: string;
}

export interface LinkingInstrumentList {
    type: LinkingInstrumentListType;
    /** Can be blank for wallets */
    heading?: string;
    paymentPresentationList: LinkingInstrument[];
}

export interface FetchCouponLinkingInstrumentData {
    paymentMethods?: LinkingInstrumentList[];
}

/** Caller input for POST /api/v3/save-payment-method-in-cache */
export interface SavePaymentMethodInCacheParams {
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cardHolderName: string;
    cardNickname: string;
    saveToLocker: boolean;
    cardBrand: string;
    brand: string;
    cardBin: string;
    tokenizeSupport: boolean;
    icon: string;
}

/** Wire body for downstream /api/v1/cards/cache */
/* eslint-disable @typescript-eslint/naming-convention */
export interface SavePaymentMethodInCacheWireBody {
    card_number: string;
    expiry_month: string;
    expiry_year: string;
    card_holder_name: string;
    card_nickname: string;
    save_to_locker: boolean;
    card_brand: string;
    brand: string;
    card_bin: string;
    tokenize_support: boolean;
    icon: string;
}
/* eslint-enable @typescript-eslint/naming-convention */
