import { COUPON_CTA_TYPES, CouponLinkingInfo } from "@swiggy-private/core-ui";
import { LinkFlowType, LinkPaymentCode } from "@swiggy-private/payment-types";
import { isEmpty } from "@swiggy-private/js-utils";

const LINK_FLOW_BY_PAYMENT_CODE: Record<LinkPaymentCode, LinkFlowType> = {
    [LinkPaymentCode.UPI_INTENT]: LinkFlowType.CLIENT_CHECK,
    [LinkPaymentCode.CRED]: LinkFlowType.CLIENT_CHECK,
    [LinkPaymentCode.APPLE_PAY]: LinkFlowType.CLIENT_CHECK,
    [LinkPaymentCode.JUSPAY]: LinkFlowType.CARD,
    [LinkPaymentCode.AMAZON_PAY]: LinkFlowType.AMAZON_SDK,
    [LinkPaymentCode.AMAZON_PAY_LATER]: LinkFlowType.AMAZON_SDK,
    [LinkPaymentCode.AMAZON_PAY_WEB]: LinkFlowType.AMAZON_SDK,
    [LinkPaymentCode.PHONEPE]: LinkFlowType.WALLET_OTP,
    [LinkPaymentCode.MOBIKWIK]: LinkFlowType.WALLET_OTP,
    [LinkPaymentCode.LAZYPAY]: LinkFlowType.PAY_LATER_OTP,
};

const isLinkPaymentCode = (code: string): code is LinkPaymentCode =>
    (Object.values(LinkPaymentCode) as string[]).includes(code);

const isClientVerifiablePaymentCode = (paymentCode: string): boolean =>
    isLinkPaymentCode(paymentCode) && LINK_FLOW_BY_PAYMENT_CODE[paymentCode] === LinkFlowType.CLIENT_CHECK;

/**
 * Backend can send APPLY or LINK_AND_APPLY for device-check codes (UPIIntent, Cred, ApplePay),
 * so APPLY with any of them must still go through the device check before the coupon is applied.
 */
export const isCouponLinkingRequired = (
    ctaType?: COUPON_CTA_TYPES | string,
    linkingInfo?: CouponLinkingInfo,
): boolean => {
    const paymentMethodList = linkingInfo?.paymentMethodList ?? [];
    if (isEmpty(paymentMethodList)) {
        return false;
    }
    if (ctaType === COUPON_CTA_TYPES.LINK_AND_APPLY) {
        return true;
    }
    return ctaType === COUPON_CTA_TYPES.APPLY && paymentMethodList.some(isClientVerifiablePaymentCode);
};