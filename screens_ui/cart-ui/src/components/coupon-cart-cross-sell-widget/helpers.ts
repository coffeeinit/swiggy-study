import { CouponCartCrossSellContent, CouponCartCrossSellIcon } from "@swiggy-private/cart-types";
import { IColors, ITypographyV2 } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import { IconName } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb/types";
import { CSSProperties } from "react";
import { isEmpty } from "@swiggy-private/js-utils";

import { CouponCartCrossSellWidgetViewProps } from "./types";

const resolveDefaultCtaColor = (isLocked: boolean, isAdded: boolean): keyof IColors => {
    if (isLocked) return "text_disabled";
    if (isAdded) return "text_High_Emphasis";
    return "special_positive";
};

/**
 * Redeemed → close on the right (default ButtonChip order).
 * Locked → lock icon via iconName, flipped to the left in styles.
 * Unlocked → no icon.
 */
const resolveChipIcon = (
    isAdded: boolean,
    isLocked: boolean,
    leftIcon?: CouponCartCrossSellIcon,
    rightIcon?: CouponCartCrossSellIcon,
): CouponCartCrossSellIcon | undefined => {
    if (isAdded) return rightIcon;
    if (isLocked) return leftIcon;
    return undefined;
};

interface GetCouponCartCrossSellWidgetViewPropsParams {
    content: CouponCartCrossSellContent;
    isLocked: boolean;
    isAdded: boolean;
    updating: boolean;
}

/** Derives render props for CouponCartCrossSellWidget from BE content + widget state. */
export const getCouponCartCrossSellWidgetViewProps = ({
    content,
    isLocked,
    isAdded,
    updating,
}: GetCouponCartCrossSellWidgetViewPropsParams): CouponCartCrossSellWidgetViewProps => {
    const titleVariant = (content.title?.properties?.dls?.textVariant ??
        "V2.body2.neutral.medium") as keyof ITypographyV2;
    const titleColor = (content.title?.properties?.dls?.textColor ?? "text_Highest_Emphasis") as keyof IColors;
    const titleStyle = content.title?.properties?.style as CSSProperties | undefined;

    const subTitleVariant = (content.sub_title?.properties?.dls?.textVariant ??
        "V2.body3.neutral.regular") as keyof ITypographyV2;
    const subTitleColor = (content.sub_title?.properties?.dls?.textColor ?? "text_Low_Emphasis") as keyof IColors;
    const subTitleStyle = content.sub_title?.properties?.style as CSSProperties | undefined;

    const ctaDls = content.cta_info?.cta_button?.properties?.dls;
    const ctaColor = (ctaDls?.textColor ?? resolveDefaultCtaColor(isLocked, isAdded)) as keyof IColors;

    const imageBorderRadius = content.image?.properties?.style?.borderRadius
        ? String(content.image.properties.style.borderRadius)
        : undefined;

    const basePrice = content.base_price;
    const finalPrice = content.final_price;
    const hasFinalPrice = !isEmpty(finalPrice) && String(finalPrice).trim() !== "";
    const shouldShowStrikedBasePrice = !isEmpty(basePrice) && String(basePrice).trim() !== "" && basePrice !== "0";
    const isFree = finalPrice === "0";
    const shouldShowPriceBlock = shouldShowStrikedBasePrice || hasFinalPrice;

    const ctaText = content.cta_info?.cta_button?.text?.trim() || (isAdded ? "Added" : "ADD");
    const chipIcon = resolveChipIcon(
        isAdded,
        isLocked,
        content.cta_info?.left_icon,
        content.cta_info?.right_icon,
    );
    const chipIconId = chipIcon?.id?.trim();
    const chipIconName = isEmpty(chipIconId) ? undefined : (chipIconId as IconName);
    const chipIconSize =
        chipIcon?.size !== undefined && Number.isFinite(chipIcon.size) ? `${chipIcon.size}px` : undefined;

    return {
        titleVariant,
        titleColor,
        titleStyle,
        subTitleVariant,
        subTitleColor,
        subTitleStyle,
        ctaColor,
        imageBorderRadius,
        imageCloudinaryId: content.image?.imageId,
        basePrice,
        finalPrice,
        shouldShowStrikedBasePrice,
        hasFinalPrice,
        isFree,
        shouldShowPriceBlock,
        ctaText,
        chipIconName,
        chipIconSize,
        iconOnLeft: isLocked && !!chipIconName,
        showQtyButtonShadow: !isLocked && !isAdded,
        isCtaDisabled: updating || isLocked,
    };
};
