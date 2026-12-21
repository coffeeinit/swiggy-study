import type { ICouponPaymentMethodTab } from "@swiggy-private/cart-types";
import type { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

import {
    SLICER_DISABLED_COLORS,
    SLICER_SELECTED_COLORS,
    SLICER_UNSELECTED_COLORS,
} from "@cart-ui/constants/CouponListing";
import type { SlicerColors, ThemeColors } from "@cart-ui/interfaces/CouponListing";

// an unknown token resolves to no colour at all, so only take backend values the theme knows
export const pickToken = (colors: ThemeColors, token: string | undefined, fallback: keyof IColors): keyof IColors =>
    token && token in colors ? (token as keyof IColors) : fallback;

export const getSlicerColors = (
    tab: ICouponPaymentMethodTab,
    isSelected: boolean,
    colors: ThemeColors,
): SlicerColors => {
    if (tab.disabled) {
        return {
            bgColor: pickToken(colors, tab.unselectedBgColor, SLICER_DISABLED_COLORS.bgColor),
            borderColor: pickToken(colors, tab.disabledBorderColor, SLICER_DISABLED_COLORS.borderColor),
            textColor: pickToken(colors, tab.disabledTextColor, SLICER_DISABLED_COLORS.textColor),
        };
    }
    if (isSelected) {
        return {
            bgColor: pickToken(colors, tab.selectedBgColor, SLICER_SELECTED_COLORS.bgColor),
            borderColor: pickToken(colors, tab.selectedBorderColor, SLICER_SELECTED_COLORS.borderColor),
            textColor: pickToken(colors, tab.selectedTextColor, SLICER_SELECTED_COLORS.textColor),
        };
    }
    return {
        bgColor: pickToken(colors, tab.unselectedBgColor, SLICER_UNSELECTED_COLORS.bgColor),
        borderColor: pickToken(colors, tab.unselectedBorderColor, SLICER_UNSELECTED_COLORS.borderColor),
        textColor: pickToken(colors, tab.unselectedTextColor, SLICER_UNSELECTED_COLORS.textColor),
    };
};

export const getSlicerLogo = (tab: ICouponPaymentMethodTab, isSelected: boolean): string | undefined => {
    if (tab.disabled) return tab.disabledImage || tab.unselectedImage;
    return isSelected ? tab.selectedImage || tab.unselectedImage : tab.unselectedImage;
};

export const buildPaymentSlicerImpressionEntries = (
    tabs: ICouponPaymentMethodTab[],
    selectedIds: string[],
): { slicerId: string; selected: boolean }[] =>
    tabs.map((tab) => ({
        slicerId: tab.id,
        selected: !tab.disabled && selectedIds.includes(tab.id),
    }));

/** Restaurant / payment listing header tabs: exactly one active tab, keyed by `tabId` for analytics. */
export const buildListingHeaderTabImpressionEntries = <TId extends string>(
    tabs: { id: TId }[],
    activeTabId: TId,
): { tabId: TId; selected: boolean }[] =>
    tabs.map((tab) => ({
        tabId: tab.id,
        selected: tab.id === activeTabId,
    }));
