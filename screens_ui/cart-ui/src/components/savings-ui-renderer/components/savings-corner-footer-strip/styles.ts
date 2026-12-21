import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { IColors, ITheme } from "@swiggy-private/dls-web-common/dist/components/types";

const SHIMMER_WIDTH = "18px";
/** How long one left-to-right pass takes (does not slow the bar — only sets sweep segment length). */
const SHIMMER_PASS_DURATION_S = 2;
/** Full loop: pass + idle before the next pass. */
const SHIMMER_CYCLE_DURATION_S = 3;
const SHIMMER_SLANT_DEG = -35;
const SHIMMER_BLUR_PX = 10;
const DEFAULT_SHIMMER_COLOR_TOKEN: keyof IColors = "positive";

const SHIMMER_SWEEP_END_PERCENT = (SHIMMER_PASS_DURATION_S / SHIMMER_CYCLE_DURATION_S) * 100;
const SHIMMER_SWEEP_RESET_PERCENT = SHIMMER_SWEEP_END_PERCENT + 0.01;

const getShimmerStripBackground = (theme: ITheme, shimmerStripColor?: string): string => {
    const colorToken = (shimmerStripColor || DEFAULT_SHIMMER_COLOR_TOKEN) as keyof IColors;
    return theme.colors[theme.colorMode][colorToken] ?? theme.colors[theme.colorMode].positive;
};

export const Container = styled.div<{ bgColor?: string; $tightenTopSpacing?: boolean; isCartV3?: boolean }>(
    ({ theme, bgColor, $tightenTopSpacing, isCartV3 }) => {
        return {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: `${theme.spacing.xxSmall} ${theme.spacing.small}`,
            background: bgColor || theme.colors[theme.colorMode].background_Secondary,
            borderBottomLeftRadius: theme.cornerRadius.small,
            borderBottomRightRadius: theme.cornerRadius.small,
            boxSizing: "border-box",
            margin: `${
                $tightenTopSpacing
                    ? `calc(${theme.spacing.xSmall} * -1)`
                    : `calc(${theme.spacing.xxSmall} + ${theme.spacing.xxxSmall})`
            } ${theme.spacing.xxxSmall} ${theme.spacing.xxxSmall}`,
            position: "relative",
            overflow: "hidden",
            ...(isCartV3 && {
                height: "32px",
            }),
        };
    },
);

export const StripContent = styled.div({
    position: "relative",
    zIndex: 2,
    width: "100%",
});

// replaceText renders a block <div>; keep icon + copy on one centered row (same pattern as bill-details subtext).
export const StripText = styled(Text)(({ theme }) => ({
    width: "100%",
    "& > div": {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: theme.spacing.xxxSmall,
        width: "100%",
        textAlign: "center",
    },
    "& img": {
        display: "block",
        flexShrink: 0,
        objectFit: "contain",
        marginRight: theme.spacing.xxxSmall,
    },
}));

export const Shimmer = styled.div<{ $shimmerStripColor?: string }>(({ theme, $shimmerStripColor }) => ({
    width: SHIMMER_WIDTH,
    height: "200%",
    transform: `rotate(${SHIMMER_SLANT_DEG}deg)`,
    background: getShimmerStripBackground(theme, $shimmerStripColor),
    filter: `blur(${SHIMMER_BLUR_PX}px)`,
    position: "absolute",
    top: "-50%",
    left: "-25%",
    animation: `savingsCornerFooterShimmerSweep ${SHIMMER_CYCLE_DURATION_S}s linear infinite`,
    zIndex: 1,
    opacity: 0.2,
    pointerEvents: "none",
    "@keyframes savingsCornerFooterShimmerSweep": {
        "0%": {
            left: "-25%",
        },
        [`${SHIMMER_SWEEP_END_PERCENT}%`]: {
            left: "115%",
        },
        [`${SHIMMER_SWEEP_RESET_PERCENT}%`]: {
            left: "-25%",
        },
        "100%": {
            left: "-25%",
        },
    },
}));
