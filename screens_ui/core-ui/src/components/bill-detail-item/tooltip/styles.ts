import styled, { keyframes } from "styled-components";
import { ITheme } from "@swiggy-private/dls-web-common/dist/components/types";

interface ITooltipGradientProps {
    gradientColor?: string;
}
export const TooltipGradient = styled.div<ITooltipGradientProps>(({ theme, gradientColor }) => ({
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100px",
    background:
        gradientColor &&
        `linear-gradient(151deg, ${theme.colors[theme.colorMode].background_Primary} 51.16%, ${gradientColor} 106.07%)`,
    borderBottomLeftRadius: theme.cornerRadius.small,
    borderBottomRightRadius: theme.cornerRadius.small,
    zIndex: 2,
}));

const tooltipBg = ({ theme }: { theme: ITheme }): string => theme.colors[theme.colorMode].background_Primary;

const fadein = keyframes`
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
`;

export const TooltipWrapper = styled.div`
    position: fixed;
    top: -${({ theme }) => theme.spacing.x3};
    left: calc(${({ theme }) => theme.spacing.xxLarge} * -1);
    z-index: ${({ theme }) => theme.elevation[theme.colorMode].skim.zIndex};
    padding: ${({ theme }) => `${theme.spacing.x11} ${theme.spacing.medium}`};
    background: ${tooltipBg};
    border-radius: ${({ theme }) => theme.cornerRadius.small};
    // Carried from Tooltip.scss; border/shadow literals were near-invisible in dark mode, so
    // they now read from themed border_Tertiary + elevation tokens (matches TooltipV2 treatment).
    border: 1px solid ${({ theme }) => theme.colors[theme.colorMode].border_Tertiary};
    box-shadow: ${({ theme }) => theme.elevation[theme.colorMode].skim.boxShadow};
    animation: ${fadein} 0.1s ease-in;
`;

export const TooltipAfter = styled.div`
    position: absolute;
    bottom: 0;
    width: calc(${({ theme }) => theme.spacing.xLarge} + 1px);
    height: ${({ theme }) => theme.spacing.medium};
    background: ${tooltipBg};
    z-index: 2;
`;

export const TooltipBefore = styled.div`
    position: absolute;
    bottom: calc(${({ theme }) => theme.spacing.x2} * -1 - 1px);
    width: ${({ theme }) => `calc(${theme.spacing.large} - 6px)`};
    height: ${({ theme }) => `calc(${theme.spacing.large} - 6px)`};
    background: ${tooltipBg};
    // Same themed border/shadow tokens as TooltipWrapper (was static rgba(0,0,0,0.05) literals).
    border: 1px solid ${({ theme }) => theme.colors[theme.colorMode].border_Tertiary};
    transform: rotate(-60deg) skew(-30deg);
    box-shadow: ${({ theme }) => theme.elevation[theme.colorMode].skim.boxShadow};
    z-index: 1;
`;

export const TooltipContent = styled.div({
    position: "relative",
    zIndex: 3,
});
