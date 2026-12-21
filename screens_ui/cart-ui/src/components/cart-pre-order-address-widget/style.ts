import styled, { css, keyframes } from "styled-components";

const BORDER_STROKE_WIDTH_PX = 1;
const BORDER_STROKE_INSET_PX = BORDER_STROKE_WIDTH_PX / 2;
const BORDER_PATH_LENGTH = 100;
const BORDER_TRAVEL_DURATION_MS = 1500;

const BORDER_FADE_IN_END_PERCENT = 25;
const BORDER_FADE_OUT_START_PERCENT = 75;

const BORDER_DASH_LENGTH = BORDER_PATH_LENGTH / 2;
const BORDER_DASH_CENTER = BORDER_DASH_LENGTH / 2;
const BORDER_DASH_SOLID_LENGTH = 20;
const BORDER_HIGHLIGHT_LAYER_COUNT = 8;
const BORDER_DASH_LAYER_STEP =
    (BORDER_DASH_LENGTH - BORDER_DASH_SOLID_LENGTH) / (2 * (BORDER_HIGHLIGHT_LAYER_COUNT - 1));

const borderFade = keyframes`
    from {
        opacity: 0;
    }
    ${BORDER_FADE_IN_END_PERCENT}%, ${BORDER_FADE_OUT_START_PERCENT}% {
        opacity: 1;
    }
    to {
        opacity: 0;
    }
`;

// SVG gradients cannot follow a stroke path, so the dash ends are faded by stacking progressively shorter,
// more opaque dashes centred on the same point. Layer opacity 1 / (count - index) makes the stacked alpha
// ramp linearly from the solid centre down to the background_Primary base stroke at both ends.
const BORDER_HIGHLIGHT_LAYERS = Array.from({ length: BORDER_HIGHLIGHT_LAYER_COUNT }, (_, index) => {
    const dashLength = BORDER_DASH_LENGTH - 2 * index * BORDER_DASH_LAYER_STEP;
    const startOffset = dashLength / 2 - BORDER_DASH_CENTER;

    return {
        dashLength,
        strokeOpacity: 1 / (BORDER_HIGHLIGHT_LAYER_COUNT - index),
        travel: keyframes`
            from {
                stroke-dashoffset: ${startOffset};
            }
            to {
                stroke-dashoffset: ${startOffset - BORDER_PATH_LENGTH};
            }
        `,
    };
});

export const BORDER_HIGHLIGHT_LAYER_INDEXES = BORDER_HIGHLIGHT_LAYERS.map((_, index) => index);

export const CartPreOrderAddressWidgetRoot = styled.div(({ theme }) => ({
    paddingBottom: theme.spacing.medium,
}));

export const CartPreOrderAddressWidgetContainer = styled.div(({ theme }) => ({
    position: "relative",
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing.xxSmall,
    height: "80px",
    paddingLeft: theme.spacing.medium,
    margin: `0 ${theme.spacing.medium}`,
    borderRadius: theme.cornerRadius.medium,
    backgroundColor: theme.colors[theme.colorMode].background_Primary,
}));

// Inset by half the stroke so the stroke sits fully inside the card and is never clipped, keeping corners as thin as edges.
export const CartPreOrderAddressWidgetBorder = styled.svg({
    position: "absolute",
    top: `${BORDER_STROKE_INSET_PX}px`,
    left: `${BORDER_STROKE_INSET_PX}px`,
    width: `calc(100% - ${BORDER_STROKE_WIDTH_PX}px)`,
    height: `calc(100% - ${BORDER_STROKE_WIDTH_PX}px)`,
    overflow: "visible",
    pointerEvents: "none",
});

const BorderRect = styled.rect.attrs({
    x: 0,
    y: 0,
    width: "100%",
    height: "100%",
    pathLength: BORDER_PATH_LENGTH,
})(({ theme }) => ({
    fill: "none",
    strokeWidth: BORDER_STROKE_WIDTH_PX,
    rx: `calc(${theme.cornerRadius.medium} - ${BORDER_STROKE_INSET_PX}px)`,
}));

export const CartPreOrderAddressWidgetBorderBase = styled(BorderRect)(({ theme }) => ({
    stroke: theme.colors.light.background_Primary,
}));

export const CartPreOrderAddressWidgetBorderHighlight = styled.g`
    animation: ${borderFade} ${BORDER_TRAVEL_DURATION_MS}ms linear 1 forwards;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        opacity: 0;
    }
`;

export const CartPreOrderAddressWidgetBorderHighlightLayer = styled(BorderRect)<{ $layerIndex: number }>(({
    theme,
    $layerIndex,
}) => {
    const { dashLength, strokeOpacity, travel } = BORDER_HIGHLIGHT_LAYERS[$layerIndex];

    return css`
        stroke: ${theme.colors[theme.colorMode].secondary};
        stroke-opacity: ${strokeOpacity};
        stroke-dasharray: ${dashLength} ${BORDER_PATH_LENGTH - dashLength};
        animation: ${travel} ${BORDER_TRAVEL_DURATION_MS}ms linear 1 forwards;

        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    `;
});

export const CartPreOrderAddressWidgetContent = styled.div({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flexShrink: 0,
    lineHeight: 0,
});
