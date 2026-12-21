import { ReactNode } from "react";
import { ITypography, IColors } from "@swiggy-private/dls-web-common/dist/components/types";
import { PlanPurchaseConfirmationProps } from "@swiggy-private/dls-web-recipe-common-web/dist/components/SwiggyOne/PlanRemoveConfirmationBottomsheet";
import { PlanDetails } from "./ExtraItem";
import { IRemovePlanMessage } from "./SwiggyOneInfo";
import { ApplyCouponPotentialComms } from "./Coupon";
import { GiftingCouponCode } from "./GiftingCart";

export enum SavingsRightSectionType {
    ICON = "icon",
    BUTTON = "button",
    LABEL = "label",
    LINK = "link",
}

export enum SavingsLineItemButtonType {
    PRIMARY = "primary",
    SECONDARY = "secondary",
}

export interface SavingsLineItemTitle {
    value?: string;
    onClick?: VoidFunction;
    titleNode?: ReactNode;
    showNewTag?: boolean;
}

export interface SavingsLineItemSubtitle {
    value?: string;
    icon?: boolean;
    subtitleNode?: ReactNode;
    onClick?: VoidFunction;
    underline?: boolean;
}

export interface SavingsLineItemRightSection {
    type: SavingsRightSectionType;
    value?: string;
    onClick?: VoidFunction;
    buttonType?: SavingsLineItemButtonType;
    color?: string;
    isCartV3?: boolean;
}

export interface OverlayLottieData {
    /** lottie json, already fetched so the row never swaps to an empty band */
    animationData: unknown;
    onComplete: VoidFunction;
    /** Fires once when the overlay is mounted on screen (after the row has entered the viewport). */
    onMount?: VoidFunction;
}

export interface SavingsLineItemData {
    icon?: string;
    onLoad?: VoidFunction;
    onLineItemClick?: VoidFunction;
    title: SavingsLineItemTitle;
    subtitle?: SavingsLineItemSubtitle;
    rightSection: SavingsLineItemRightSection;
    bottomText?: string;
    bottomSheetProps?: PlanPurchaseConfirmationProps;
    showRemovePlanConfirmation?: boolean;
    planDetails?: PlanDetails;
    footerCommsStrip?: ApplyCouponPotentialComms;
    couponCodeList?: {
        applied?: boolean;
        codes?: GiftingCouponCode[];
        impressionEventCallback?: (couponCode: GiftingCouponCode, applied?: boolean) => void;
    };
    footerType?: string;
    overlayLottie?: OverlayLottieData;
}

export interface SavingsLineItemProps {
    removePlanMessage: IRemovePlanMessage;
    SavingsLineItemData: SavingsLineItemData;
    isCartV3?: boolean;
}

export interface SavingsCornerFooterStripData {
    text: string;
    backgroundColor?: string;
    textVariant?: keyof ITypography;
    textColor?: keyof IColors;
    showShimmer?: boolean;
    shimmerStripColor?: string;
    onLoad?: VoidFunction;
}
