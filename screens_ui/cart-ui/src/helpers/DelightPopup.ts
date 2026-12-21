import { RewardCashBurnTDSuccessCardTypes, TDSuccessCardType } from "@swiggy-private/cart-types";
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types.internal";

/** FoodCash / DineCash auto-apply delight popups (badge overhang, shared analytics fields). */
export const isRewardCashBurnDelightPopup = (cardType?: string): boolean =>
    !!cardType && RewardCashBurnTDSuccessCardTypes.includes(cardType as TDSuccessCardType);

export const getSubTextVariantAndColor = (
    isPHCallout: boolean,
    isJioHotstarFlow?: boolean
): { variant: keyof ITypography; color: keyof IColors } => {
    if (isJioHotstarFlow) {
        return {
            variant: "V2.body2.neutral.medium",
            color: "text_Med_Emphasis",
        };
    }

    if (isPHCallout) {
        return {
            variant: "V2.body2.neutral.regular",
            color: "text_Med_Emphasis",
        };
    }

    return {
        variant: "V2.body1.neutral.regular",
        color: "text_Highest_Emphasis",
    };
};
