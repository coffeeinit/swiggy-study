import styled, { css, keyframes } from "styled-components";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import {
    SAVINGS_TEXT_SHIMMER_DELAY_MS,
    SAVINGS_TEXT_SHIMMER_DURATION_MS,
    SAVINGS_TEXT_SHIMMER_HIGHLIGHT,
    SAVINGS_TEXT_SHIMMER_PASSES,
} from "./constants";

export const SAVINGS_PILL_ICON_SIZE = "26px";
export const SAVINGS_PILL_LOTTIE_WIDTH = "124px";
export const SAVINGS_PILL_LOTTIE_HEIGHT = "40px";
export const SAVINGS_PILL_CARD_HEIGHT = "36px";

export const LottieSlot = styled.div({
    width: SAVINGS_PILL_LOTTIE_WIDTH,
    height: SAVINGS_PILL_LOTTIE_HEIGHT,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    overflow: "hidden",
    pointerEvents: "none",
    "& > div": {
        width: "100%",
        height: "100%",
    },
    button: {
        width: "100%",
        height: "100%",
        padding: 0,
        border: "none",
        background: "transparent",
        pointerEvents: "none",
    },
});

export const WidgetCard = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    gap: "2px",
    height: SAVINGS_PILL_CARD_HEIGHT,
    boxSizing: "border-box",
    padding: `${theme.spacing.xxxSmall} ${theme.spacing.small} ${theme.spacing.xxxSmall} ${theme.spacing.xxSmall}`,
    borderRadius: "18px",
    border: `1px solid ${theme.colors[theme.colorMode].border_Tertiary}`,
    flexShrink: 0,
    marginLeft: theme.spacing.xSmall,
}));

export const IconWrapper = styled.div({
    width: SAVINGS_PILL_ICON_SIZE,
    height: SAVINGS_PILL_ICON_SIZE,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
});

export const WidgetIcon = styled(Image)({
    width: SAVINGS_PILL_ICON_SIZE,
    height: SAVINGS_PILL_ICON_SIZE,
    display: "block",
    objectFit: "contain",
});

const textShimmer = keyframes`
    0% {
        background-position: 100% 0;
    }
    100% {
        background-position: 0% 0;
    }
`;

export const SavingMessage = styled(Text)<{ $shimmer: boolean }>(
    ({ theme, $shimmer }) => css`
        white-space: nowrap;
        margin-left: ${theme.spacing.xxxSmall};
        ${$shimmer &&
        css`
            background-image: linear-gradient(
                100deg,
                currentColor 38%,
                ${SAVINGS_TEXT_SHIMMER_HIGHLIGHT} 50%,
                currentColor 62%
            );
            background-size: 250% 100%;
            background-repeat: no-repeat;
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: ${textShimmer} ${SAVINGS_TEXT_SHIMMER_DURATION_MS}ms ease-in-out ${SAVINGS_TEXT_SHIMMER_DELAY_MS}ms
                ${SAVINGS_TEXT_SHIMMER_PASSES};
        `}
        @media (prefers-reduced-motion: reduce) {
            animation: none;
            background-image: none;
            -webkit-text-fill-color: currentColor;
        }
    `,
);
