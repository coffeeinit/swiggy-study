import { IPreOrderData } from "@swiggy-private/cart-types";
import { isToingFlow } from "@swiggy-private/checkout-core";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types";
import { isEmpty } from "@swiggy-private/js-utils";
import { getFormattedNumber } from "@swiggy-private/super-ui";

import { getToingRtbHeaderLottieArray } from "@cart-client/hooks/useToingRtbHeaderLottie/helpers";
import { ReviewedCart } from "@cart-client/interfaces/Cart";

const TOTAL_DISCOUNT_PLACEHOLDER = "{{total_discount}}";

export function interpolateTotalDiscountInSavingsCallout(
    text: string | undefined,
    totalDiscount: number | undefined,
): string {
    if (isEmpty(text)) {
        return "";
    }
    if (isEmpty(totalDiscount) || !text.includes(TOTAL_DISCOUNT_PLACEHOLDER)) {
        return text;
    }
    return text.split(TOTAL_DISCOUNT_PLACEHOLDER).join(`₹${getFormattedNumber(totalDiscount)}`);
}

export const isToingRtbXp = (cartResponse: ReviewedCart | null): boolean => {
    return isToingFlow() && getToingRtbHeaderLottieArray(cartResponse).length > 0;
};

export const getToingHeaderContainerBackground = (
    preOrderData: IPreOrderData | undefined,
    applyRtbScrolledHeaderSurface: boolean,
    colors: Pick<IColors, "primary" | "background_Primary">,
): string => {
    if (!isEmpty(preOrderData)) {
        return colors.primary;
    }
    if (applyRtbScrolledHeaderSurface) {
        return colors.background_Primary;
    }
    return "transparent";
};
