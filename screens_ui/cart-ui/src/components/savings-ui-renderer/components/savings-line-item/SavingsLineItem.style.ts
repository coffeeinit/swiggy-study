import styled, { DefaultTheme, keyframes } from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { LottieAnimation } from "@swiggy-private/core-ui";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import { getCornerRadius } from "@swiggy-private/dls-web-common/dist/components/themes/CornerRadiusMapping/mapping";

import { PAYMENT_COUPON_LOTTIE_BG } from "@cart-ui/constants/Color";

const ICON_WIDTH = "20px";
const ICON_HEIGHT = "20px";
const BOTTOM_TEXT_CONTAINER_BG =
    "linear-gradient(90deg, rgba(255, 255, 255, 0.80) 0%, rgba(240, 240, 245, 0.80) 20%, rgba(255, 255, 255, 0.80) 100%)";

export const SAVINGS_LINE_ITEM_CONSTANTS = {
    TOOLTIP_CONTAINER_TOP_OFFSET: "42px",
    TOOLTIP_CONTAINER_LEFT_OFFSET: "-2px",
};

// Opacity, not background-color: `transparent` is rgba(0,0,0,0), so a color tween drifts toward black and looks jerky.
export const OVERLAY_LOTTIE_FADE_IN_MS = 400;
export const OVERLAY_LOTTIE_FADE_OUT_MS = 300;

const overlayLottieFadeIn = keyframes({
    from: { opacity: 0 },
    to: { opacity: 1 },
});

interface IStyles {
    theme?: DefaultTheme;
    hasNoSubtitle?: boolean;
    isSecondaryButton?: boolean;
    color?: string;
}

export const OuterContainer = styled.div(({ theme }) => {
    return {
        position: "relative",
        padding: theme.spacing.medium,
    };
});

// Sits over the row (the row stays rendered beneath it); clicks go through to the row.
// The solid background hides the row while the (transparent) lottie plays, and fills the space the
// lottie leaves around itself. PaymentCouponFtueLottie sizes itself to fill this container.
// Template syntax: keyframes throw if they are passed into the object form of styled().
// Fade-out clears the animation so the opacity transition can run, and transitionend stays the lottie-end signal.
export const OverlayLottieContainer = styled.div<{ $isFading?: boolean }>`
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
    background-color: ${PAYMENT_COUPON_LOTTIE_BG};
    opacity: ${({ $isFading }) => ($isFading ? 0 : 1)};
    will-change: opacity;
    animation: ${overlayLottieFadeIn} ${OVERLAY_LOTTIE_FADE_IN_MS}ms ease-in-out;

    ${({ $isFading }) =>
        $isFading &&
        `
            animation: none;
            transition: opacity ${OVERLAY_LOTTIE_FADE_OUT_MS}ms ease-in-out;
        `}

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

// Both boxes are pinned to the overlay's edges. A percentage height inside LottieAnimation's <button> is not
// reliable, so the lottie's own element (it receives `className`) is sized by its absolute offsets instead.
// The svg then fills the row and "meet" scales and centres the artwork.
export const FtueLottieContainer = styled.div({
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
});

export const FtueLottie = styled(LottieAnimation)({
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
});

export const Container = styled.div<IStyles>(({ theme, hasNoSubtitle }) => {
    return {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "relative",

        // Button reset styles when rendered as button (for Apply Coupon container)
        "&[type='button']": {
            background: "transparent",
            width: "100%",
            border: "none",
            padding: 0,
            margin: 0,
            cursor: "pointer",
            textAlign: "inherit" as const,
            fontFamily: "inherit",
        },

        "::before": {
            content: hasNoSubtitle ? "''" : undefined,
            position: "absolute",
            top: `calc((${theme.spacing.xxSmall} + ${theme.spacing.xxxSmall}) * -1)`,
            right: `calc(${theme.spacing.medium} * -1)`,
            left: "0",
            bottom: `calc(${theme.spacing.xxSmall} * -1)`,
        },
    };
});

export const TooltipContainer = styled.div({
    position: "absolute",
    left: SAVINGS_LINE_ITEM_CONSTANTS.TOOLTIP_CONTAINER_LEFT_OFFSET,
    top: SAVINGS_LINE_ITEM_CONSTANTS.TOOLTIP_CONTAINER_TOP_OFFSET,
    zIndex: 2,
});

export const TextWrapper = styled(Text)(({ theme }) => {
    return {
        marginLeft: theme.spacing.small,
        marginRight: theme.spacing.xSmall,
    };
});

// inline so the tag follows the last word of a wrapped title instead of sitting beside the block
export const InlineNewTagWrapper = styled.span(({ theme }) => ({
    display: "inline-flex",
    verticalAlign: "middle",
    marginLeft: theme.spacing.xSmall,
}));

export const TooltipNodeWrapper = styled.div(({ theme }) => {
    return {
        marginLeft: theme.spacing.small,
        marginRight: theme.spacing.xSmall,
    };
});

export const ImageContainer = styled.div<{ isBlackUser: boolean }>(({ isBlackUser }) => {
    const flexCenter = isBlackUser ? { display: "flex", justifyContent: "center", alignItems: "center" } : {};
    return {
        width: ICON_WIDTH,
        height: ICON_HEIGHT,
        alignSelf: "flex-start",
        ...flexCenter,
    };
});

export const TitleContainer = styled.div(() => {
    return {
        display: "flex",
        alignItems: "center",
    };
});

export const SubtitleContainer = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => {
    return {
        marginLeft: `calc(${theme.spacing.small} + ${isCartV3 ? "20px" : ICON_WIDTH})`,
        display: "flex",
        alignItems: "center",
        position: "relative",
        width: "fit-content",

        "::before": {
            content: "''",
            position: "absolute",
            top: `calc(${theme.spacing.xxSmall} * -1)`,
            right: `calc(${theme.spacing.xxxSmall} * -1)`,
            left: `calc(${theme.spacing.xxxSmall} * -1)`,
            bottom: `calc(${theme.spacing.xxSmall} * -1)`,
        },
    };
});

export const OneTapButton = styled.div<IStyles>(({ theme, isSecondaryButton, color }) => {
    const primaryColor = color || theme.colors[theme.colorMode].primary;

    const _color = isSecondaryButton ? theme.colors[theme.colorMode].text_Med_Emphasis : primaryColor;

    return {
        minWidth: "60px",
        border: `1px solid ${_color}`,
        padding: theme.spacing.xSmall,
        borderRadius: getCornerRadius(theme, "small"),
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "34px",
        overflow: "hidden",
    };
});

export const LabelContainer = styled.div(() => {
    return {
        alignSelf: "flex-start",

        // Reset button styles when rendered as button
        background: "none",
        border: "none",
        padding: 0,
        margin: 0,
        cursor: "pointer",
        textAlign: "inherit" as const,
        fontFamily: "inherit",
    };
});

export const IconWrapper = styled.div(() => {
    return {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",

        span: {
            marginTop: `-1px`,
        },
    };
});

export const BottomTextContainer = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => {
    return {
        padding: `${theme.spacing.xxSmall} 0 ${theme.spacing.xxSmall} calc(${ICON_WIDTH} + ${theme.spacing.small})`,
        paddingTop: isCartV3 ? "0px" : theme.spacing.xxSmall,
        marginTop: isCartV3 ? "0px" : theme.spacing.xxSmall,
        background: isCartV3 ? "transparent" : BOTTOM_TEXT_CONTAINER_BG,
    };
});

export const RightChevronWrapper = styled.div(() => {
    return {
        marginRight: "-3px",
        marginTop: "1px",
    };
});

export const SubtitleIconWrapper = styled.div(({ theme }) => {
    return {
        display: "inline",
        marginLeft: theme.spacing.xxxSmall,
    };
});

export const ButtonTextWrapper = styled(Text)<{ textColor?: string; isSecondaryButton?: boolean }>(({
    textColor,
    isSecondaryButton,
}) => {
    return {
        marginTop: "1px",
        ...(!isSecondaryButton &&
            textColor && {
                color: textColor,
            }),
    };
});

// display inline to keep arrow icon inline with 2 liner text
export const Subtitle = styled(Text)<{ $underline?: boolean }>(({ $underline }) => {
    return {
        display: "inline",
        div: {
            display: "inline",
        },
        textDecoration: $underline ? "underline" : undefined,
    };
});

export const GenericIconWrapper = styled(GenericIcon)(({ theme }) => {
    return {
        display: "inline-flex!important",
        transform: `translatey(${theme.spacing.xxxSmall})`,
    };
});
