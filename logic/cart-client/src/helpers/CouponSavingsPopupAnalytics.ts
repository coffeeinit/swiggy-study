import { isEmpty } from "@swiggy-private/js-utils";

import { getCouponType } from "@cart-client/analytics/helper";
import { CouponSavingsPopupAnalytics, SyncApplyCouponCartParams } from "@cart-client/interfaces/Coupon";

export const buildNextCouponSavingsPopupAnalyticsPayload = (
    previous: CouponSavingsPopupAnalytics | undefined,
    params: SyncApplyCouponCartParams,
): CouponSavingsPopupAnalytics => {
    if (params.isUserConsentProvidedForMROSwitch && previous) {
        return { ...previous, couponCode: params.couponCode || previous.couponCode };
    }
    const fromListing = Boolean(params.isCouponListingFlow);
    return {
        couponCode: params.couponCode,
        isPaymentCoupon: Boolean(params.isPaymentCouponListingFlow),
        fromListing,
        section: fromListing ? params.couponListingSection : undefined,
        tab: fromListing ? params.couponListingTab : undefined,
    };
};

export const getCouponSavingsPopupContext = ({
    text,
    couponCode,
    isPaymentCoupon,
    fromListing,
    section,
    tab,
}: CouponSavingsPopupAnalytics & { text: string }): string => {
    const context: Record<string, string> = { text };
    if (!isEmpty(couponCode)) {
        // eslint-disable-next-line @typescript-eslint/naming-convention
        context.coupon_code = couponCode;
        // eslint-disable-next-line @typescript-eslint/naming-convention
        context.coupon_type = getCouponType(isPaymentCoupon);
    }
    if (fromListing && !isEmpty(section)) {
        context.section = section;
    }
    if (fromListing && !isEmpty(tab)) {
        context.tab = tab;
    }
    return JSON.stringify(context);
};
