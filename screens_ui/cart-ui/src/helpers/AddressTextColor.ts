import { IPreOrderData } from "@swiggy-private/cart-types";
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types";
import { isEmpty } from "@swiggy-private/js-utils";

const hasPreOrderContext = (preOrderData?: IPreOrderData): boolean => {
    return Boolean(preOrderData && !isEmpty(preOrderData));
};

export const getHeaderTextColor = (isRtbXpEnabled: boolean, preOrderData?: IPreOrderData): keyof IColors => {
    if (hasPreOrderContext(preOrderData)) {
        return "text_Low_Emphasis";
    }
    if (isRtbXpEnabled) {
        return "text_Highest_Emphasis";
    }
    return "text_inverse_High_Emphasis";
};

export const getTitleTextColor = (isRtbXpEnabled: boolean, preOrderData?: IPreOrderData): keyof IColors => {
    if (hasPreOrderContext(preOrderData) || isRtbXpEnabled) {
        return "text_Low_Emphasis";
    }
    return "text_inverse_Med_Emphasis";
};

export const getTitleTextVariant = (preOrderData?: IPreOrderData): keyof ITypography => {
    if (hasPreOrderContext(preOrderData)) {
        return "V2.body3.neutral.regular";
    }
    return "V2.body3.neutral.medium";
};

export const getToingHeaderTextStyles = (isRtbXpEnabled: boolean, preOrderData?: IPreOrderData) => ({
    headerTextColor: getHeaderTextColor(isRtbXpEnabled, preOrderData),
    titleTextColor: getTitleTextColor(isRtbXpEnabled, preOrderData),
    titleTextVariant: getTitleTextVariant(preOrderData),
});
