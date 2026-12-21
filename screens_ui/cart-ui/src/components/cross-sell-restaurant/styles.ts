import styled, { css, keyframes } from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Button } from "@swiggy-private/dls-web-core/dist/components/Button";
import { getCloudinaryUrl } from "@swiggy-private/core-ui";

import {
    ADD_BUTTON_BACKGROUND_GRADIENT,
    ADD_BUTTON_HEIGHT,
    ADD_BUTTON_WIDTH,
    HEADER_BACKGROUND_IMAGE_ID,
    HEADER_HEIGHT,
    INTRO_LOTTIE_HEIGHT,
    INTRO_LOTTIE_WIDTH,
    SHIMMER_PRICE_WIDTH,
    SHIMMER_LINE_HEIGHT,
    SHIMMER_RESTAURANT_NAME_WIDTH,
    ITEM_IMAGE_HEIGHT,
    ITEM_IMAGE_WIDTH,
    ITEM_ROW_REVEAL_DURATION_MS,
    RESTAURANT_NAME_REVEAL_DURATION_MS,
    RESTAURANT_NAME_REVEAL_EASING,
    RESTAURANT_NAME_REVEAL_OFFSET,
    PRICING_WIDTH,
    RESTAURANT_NAME_WIDTH,
} from "./constants";

// Same outer spacing and radius as the cart's item card so the two line up.
export const Container = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    margin: `0 ${theme.spacing.medium} ${theme.spacing.medium}`,
    borderRadius: theme.cornerRadius.medium,
    background: theme.colors[theme.colorMode].background_Primary,
    overflow: "hidden",

    ...(isCartV3 && {
        border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
        boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
    }),
}));

export const Header = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    height: HEADER_HEIGHT,
    padding: `${theme.spacing.xSmall} ${theme.spacing.medium} 0`,
    backgroundImage: `url(${getCloudinaryUrl(HEADER_BACKGROUND_IMAGE_ID)})`,
    backgroundSize: "100% 100%",
    backgroundRepeat: "no-repeat",
}));

export const IntroLottieContainer = styled.div({
    width: "100%",
    height: INTRO_LOTTIE_HEIGHT,
    maxWidth: "100%",
    marginTop: "2px",
});

const restaurantNameReveal = keyframes`
    from {
        opacity: 0;
        transform: translateY(${RESTAURANT_NAME_REVEAL_OFFSET});
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

// Hidden with opacity, not unmounted, so the header doesn't shift when the name appears.
export const RestaurantName = styled(Text)<{ $isVisible: boolean }>`
    opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0)};
    max-width: ${RESTAURANT_NAME_WIDTH};
    ${({ $isVisible }) =>
        $isVisible &&
        css`
            animation: ${restaurantNameReveal} ${RESTAURANT_NAME_REVEAL_DURATION_MS}ms ${RESTAURANT_NAME_REVEAL_EASING}
                both;
        `}

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const itemRowReveal = keyframes`
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
`;

// Template syntax because keyframes can't be interpolated into object styles.
export const ItemRow = styled.div`
    display: flex;
    align-items: center;
    padding: ${({ theme }) => `${theme.spacing.xxSmall} ${theme.spacing.medium} ${theme.spacing.medium}`};
    animation: ${itemRowReveal} ${ITEM_ROW_REVEAL_DURATION_MS}ms ease-out both;
    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

export const PriceText = styled(Text)<{ $isStrikeThrough?: boolean }>(({ $isStrikeThrough }) => ({
    textDecoration: $isStrikeThrough ? "line-through" : "none",
}));

export const ItemImageContainer = styled.div(({ theme }) => ({
    width: ITEM_IMAGE_WIDTH,
    height: ITEM_IMAGE_HEIGHT,
    flexShrink: 0,
    borderRadius: theme.cornerRadius.xSmall,
    overflow: "hidden",
    boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.35)",
    rotate: "-4deg",
    border: `1px solid ${theme.colors[theme.colorMode].canvas_Primary}`,
}));

export const AddButton = styled(Button)(({ theme }) => ({
    width: ADD_BUTTON_WIDTH,
    minWidth: ADD_BUTTON_WIDTH,
    height: ADD_BUTTON_HEIGHT,
    flexShrink: 0,
    borderRadius: theme.cornerRadius.xSmall,
    border: `1px solid ${theme.colors[theme.colorMode].positive}`,
    background: `${ADD_BUTTON_BACKGROUND_GRADIENT}`,
}));

export const ItemTitle = styled(Text)({
    flex: 1,
    minWidth: 0,
    margin: "0px 8px",
});

export const FoodIconContainer = styled.span(({ theme }) => ({
    marginRight: theme.spacing.xxSmall,
    verticalAlign: "middle",
}));

export const PriceContainer = styled.div({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    flexShrink: 0,
    minWidth: PRICING_WIDTH,
});

const shimmerSweep = keyframes`
    0% {
        background-position: -1000px 0;
    }

    100% {
        background-position: 1000px 0;
    }
`;

const ShimmerBlock = styled.div`
    background: ${({ theme }) =>
        `linear-gradient(90deg, ${theme.colors[theme.colorMode].background_Secondary} 0%, ${
            theme.colors[theme.colorMode].background_Tertiary
        } 52%, ${theme.colors[theme.colorMode].background_Secondary} 100%)`};
    background-size: 1000px 100%;
    animation: ${shimmerSweep} 3s infinite linear;
    border-radius: ${({ theme }) => theme.cornerRadius.small};
`;

// Same box as Header so the card doesn't jump when data replaces the shimmer.
export const ShimmerHeader = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing.xxSmall,
    boxSizing: "border-box",
    height: HEADER_HEIGHT,
    padding: `${theme.spacing.xSmall} ${theme.spacing.medium} 0`,
}));

export const ShimmerIntro = styled(ShimmerBlock)({
    width: INTRO_LOTTIE_WIDTH,
    maxWidth: "100%",
    height: INTRO_LOTTIE_HEIGHT,
});

export const ShimmerRestaurantName = styled(ShimmerBlock)({
    width: SHIMMER_RESTAURANT_NAME_WIDTH,
    height: SHIMMER_LINE_HEIGHT,
});

export const ShimmerImage = styled(ShimmerBlock)({
    width: ITEM_IMAGE_WIDTH,
    height: ITEM_IMAGE_HEIGHT,
    flexShrink: 0,
});

export const ShimmerTitle = styled(ShimmerBlock)(({ theme }) => ({
    flex: 1,
    height: SHIMMER_LINE_HEIGHT,
    margin: `0 ${theme.spacing.xSmall}`,
}));

export const ShimmerPrice = styled(ShimmerBlock)({
    width: SHIMMER_PRICE_WIDTH,
    height: SHIMMER_LINE_HEIGHT,
    flexShrink: 0,
});
