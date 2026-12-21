import { isEmpty } from "@swiggy-private/js-utils";

import { getCouponType } from "../analytics/helper";

export const getSavingsCornerClickStreamData = (title?: string, subtitle?: string, isPaymentCouponWidget?: boolean) => {
    return {
        headerString: title,
        subHeadString: subtitle,
        couponType: getCouponType(isPaymentCouponWidget),
    };
};

const CASHBACK_PERCENTAGE_PLACEHOLDER = "{{cashbackPercentage}}";

export function interpolateCashbackPercentageInFoodCashEarnStrip(
    text: string | undefined,
    cashbackPercentage: number | string | undefined,
): string {
    if (isEmpty(text)) {
        return "";
    }
    if (isEmpty(cashbackPercentage) || !text.includes(CASHBACK_PERCENTAGE_PLACEHOLDER)) {
        return text;
    }
    return text.replace(CASHBACK_PERCENTAGE_PLACEHOLDER, String(cashbackPercentage));
}
