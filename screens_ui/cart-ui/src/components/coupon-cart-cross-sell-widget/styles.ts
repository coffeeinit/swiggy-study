import styled from "styled-components";
import { CardContainer } from "@swiggy-private/dls-web-core/dist/components/CardContainer";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

import { COUPON_CART_CROSS_SELL_WIDGET_HEIGHT_PX, COUPON_CART_CROSS_SELL_CTA_MIN_WIDTH_PX } from "./constants";

export const Container = styled(CardContainer)(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    height: `${COUPON_CART_CROSS_SELL_WIDGET_HEIGHT_PX}px`,
    gap: theme.spacing.xSmall,
    padding: `${theme.spacing.small} ${theme.spacing.medium}`,
    margin: `0 ${theme.spacing.medium} ${theme.spacing.small}`,
    border: "none",
}));

export const ImageWrapper = styled.div<{ borderRadius?: string }>(({ theme, borderRadius }) => ({
    width: theme.spacing.x14,
    height: theme.spacing.x14,
    borderRadius: borderRadius ?? theme.cornerRadius.rounded,
    overflow: "hidden",
    flexShrink: 0,
}));

export const StyledImage = styled(Image)({
    width: "100%",
    height: "100%",
    objectFit: "cover",
});

export const DetailsBlock = styled.div(({ theme }) => ({
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    minWidth: 0,
    gap: theme.spacing.x5,
}));

export const TextBlock = styled.div(({ theme }) => ({
    minWidth: 0,
    display: "flex",
    flex: 1,
    flexDirection: "column",
    gap: theme.spacing.xxxSmall,
}));

export const Actions = styled.div(() => ({
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
}));

/** Matches cart quantity AddButton DEFAULT border + shadow. */
const QTY_BUTTON_BOX_SHADOW = "0px 3px 8px rgba(40, 44, 63, 0.08)";

/** Styles ButtonChip root (it does not forward className). */
export const CtaButtonWrapper = styled.div<{
    labelColor: keyof IColors;
    iconOnLeft?: boolean;
    /** Unlocked ADD: same shadow as cart qty stepper; otherwise border only. */
    showQtyButtonShadow?: boolean;
    iconSize?: string;
}>(({ theme, labelColor, iconOnLeft, showQtyButtonShadow, iconSize }) => ({
    display: "flex",
    flexShrink: 0,
    "& > div": {
        width: `${COUPON_CART_CROSS_SELL_CTA_MIN_WIDTH_PX}px`,
        maxWidth: `${COUPON_CART_CROSS_SELL_CTA_MIN_WIDTH_PX}px`,
        height: theme.spacing.x14,
        boxShadow: showQtyButtonShadow ? QTY_BUTTON_BOX_SHADOW : "none",
        borderRadius: theme.cornerRadius.xSmall,
        borderColor: theme.colors[theme.colorMode].border_Subtle_Secondary,
        backgroundColor: theme.colors[theme.colorMode].background_Primary,        padding: `0 ${theme.spacing.xSmall}`,
        // ButtonChip only renders a trailing icon; reverse flow for locked (lock on left).
        ...(iconOnLeft ? { direction: "rtl" as const } : null),
        // ButtonChip default gridGap (xSmall) is wide for "Added" + close; tighten when icon is on the right.
        ...(!iconOnLeft ? { gap: "1.5px", alignItems: "center", padding: `0 6px` } : null),
    },
    "& > div > *": {
        ...(iconOnLeft ? { direction: "ltr" as const } : null),
    },
    ...(iconSize
        ? {
              "& svg": {
                  width: iconSize,
                  height: iconSize,
              },
          }
        : null),
    // ButtonChip hardcodes V2.body2.neutral.medium — Overline/neutral bold when no left icon (ADD / Added+close).
    "& > div > div:first-of-type": {
        color: `${theme.colors[theme.colorMode][labelColor]} !important`,
        ...(!iconOnLeft ? theme.typography["V2.overline.neutral.bold"] : null),
    },
}));

export const PriceBlock = styled.div({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "center",
    lineHeight: 1.2,
});
