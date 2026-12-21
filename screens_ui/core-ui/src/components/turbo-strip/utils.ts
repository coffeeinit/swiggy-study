import { isToingAppFlow } from "@core-ui/helpers/Channel";
import { TurboStripData, TurboStripType } from "@core-ui/interfaces/Turbo";
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types";
import { isEmpty } from "@swiggy-private/js-utils";
import { COD_FEATURE_STRIP_GRADIENT, COD_FEATURE_STRIP_GRADIENT_TOING } from "./constants";

export const isCODFeatureStrip = (type: TurboStripType = TurboStripType.STATIC): boolean => {
    return [TurboStripType.DYNAMIC_PAYMENT_METHOD_FEES_STRIP, TurboStripType.COD_TRUE_PSLA].includes(type);
};

export const getCodFeatureStripGradient = (): string => {
    return isToingAppFlow() ? COD_FEATURE_STRIP_GRADIENT_TOING : COD_FEATURE_STRIP_GRADIENT;
};

export const getTextVariantAndColor = (
    type: TurboStripType,
): {
    textVariant: keyof ITypography;
    patternTextVariant: keyof ITypography;
    textColor: keyof IColors;
    patternTextColor: keyof IColors;
} => {
    switch (type) {
        case TurboStripType.STATIC_INVERSE:
            return {
                textVariant: "V2.overline.neutral.medium",
                patternTextVariant: "V2.overline.neutral.medium",
                textColor: "text_High_Emphasis",
                patternTextColor: "text_Highest_Emphasis",
            };
        case TurboStripType.DYNAMIC_SPLIT_PAY_INFO:
            return {
                textVariant: "V2.body2.neutral.medium",
                patternTextVariant: "V2.body2.neutral.bold",
                textColor: "text_Button_Secondary",
                patternTextColor: "swiggy_One",
            };
        case TurboStripType.DYNAMIC_PAYMENT_METHOD_FEES_STRIP:
        case TurboStripType.COD_TRUE_PSLA:
            return {
                textVariant: "V2.body3.neutral.medium",
                patternTextVariant: "V2.body3.neutral.medium",
                textColor: "special_primary",
                patternTextColor: "special_primary",
            };
        default:
            return {
                textVariant: "V2.body3.neutral.medium",
                patternTextVariant: "V2.body3.neutral.medium",
                textColor: "text_High_Emphasis",
                patternTextColor: "text_Highest_Emphasis",
            };
    }
};

export const getTurboStripCalloutText = (data?: TurboStripData | null): string => {
    const calloutText = data?.meta?.callout?.text?.trim();
    return isEmpty(calloutText) ? "" : (calloutText as string);
};
