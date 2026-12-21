import styled, { css, keyframes } from "styled-components";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import Tick16Icon from "@swiggy-private/dls-web-icons/dist/web/generic/tick/16";

export const APPLIED_ROW_SHIMMER_DURATION_MS = 900;
export const APPLIED_ROW_CIRCLE_SCALE_DURATION_MS = 250;
export const APPLIED_ROW_TICK_POP_DURATION_MS = 200;
export const APPLIED_ROW_TICK_POP_DELAY_MS = 150;

const Container = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    padding: `${theme.spacing.medium} ${theme.spacing.small}`,
}));

const LeftImage = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    marginRight: theme.spacing.x5,
    flexShrink: 0,
    width: theme.spacing.xLarge,
    height: theme.spacing.xLarge,
}));

const Content = styled.div(({ theme }) => ({
    display: "flex",
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    minWidth: 0,
    gap: theme.spacing.xxxSmall,
}));

const RightSection = styled.button(({ theme }) => ({
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    alignSelf: "center",
    marginLeft: "auto",
    padding: 0,
    border: "none",
    background: "transparent",
    cursor: "default",
    color: theme.colors[theme.colorMode].text_High_Emphasis,
    "&[type='button']": {
        cursor: "pointer",
    },
}));

// Sweep exactly one background period (150% → -50%) so the green band crosses
// the text exactly once, right to left; repeat keeps the text fully covered
// (transparent fill would otherwise expose gaps).
const shimmerTextSweep = keyframes`
    0% {
        background-position: 150% center;
    }
    100% {
        background-position: -50% center;
    }
`;

const ShimmerTitle = styled.span(({ theme }) => {
    const colors = theme.colors[theme.colorMode];
    return css`
        display: inline-block;
        background: linear-gradient(
            90deg,
            ${colors.text_High_Emphasis} 0%,
            ${colors.text_High_Emphasis} 40%,
            ${colors.positive} 50%,
            ${colors.text_High_Emphasis} 60%,
            ${colors.text_High_Emphasis} 100%
        );
        background-size: 200% 100%;
        background-repeat: repeat;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: ${shimmerTextSweep} ${APPLIED_ROW_SHIMMER_DURATION_MS}ms ease-in-out 1 forwards;
    `;
});

const circleScaleIn = keyframes`
    0% {
        transform: scale(0);
    }
    100% {
        transform: scale(1);
    }
`;

const tickPopIn = keyframes`
    0% {
        transform: scale(0);
    }
    70% {
        transform: scale(1.25);
    }
    100% {
        transform: scale(1);
    }
`;

const AppliedCircle = styled.div(({ theme }) => {
    const colors = theme.colors[theme.colorMode];
    return css`
        display: flex;
        align-items: center;
        justify-content: center;
        width: ${theme.spacing.x10};
        height: ${theme.spacing.x10};
        border-radius: 50%;
        background-color: ${colors.positive};
        animation: ${circleScaleIn} ${APPLIED_ROW_CIRCLE_SCALE_DURATION_MS}ms ease-out forwards;
    `;
});

// GenericIcon's strokeColor must be passed as a prop — the SVG path's own
// stroke attribute overrides any inherited CSS color.
const AppliedTickIcon = styled(GenericIcon).attrs({
    Icon: Tick16Icon,
    strokeColor: "text_inverse_Highest_Emphasis",
})`
    animation: ${css`
        ${tickPopIn} ${APPLIED_ROW_TICK_POP_DURATION_MS}ms ease-out ${APPLIED_ROW_TICK_POP_DELAY_MS}ms both
    `};
`;

export { Container, LeftImage, Content, RightSection, ShimmerTitle, AppliedCircle, AppliedTickIcon };
