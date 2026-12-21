//deps
import styled, { css, keyframes } from "styled-components";

//components
import { RoundCloseIcon } from "@core-ui/components/round-close-icon";
import { isEmpty } from "@swiggy-private/js-utils";

const containerWidth = 264;
const tooltipCloseIconHeight = 16;
const arrowDimensions = 12;
const tooltipAnimationDuration = 300;

const tooltipPopIn = keyframes`
    0% {
        transform: scale(0.3);
        opacity: 0;
    }

    70% {
        transform: scale(1.03);
        opacity: 1;
    }

    100% {
        transform: scale(1);
        opacity: 1;
    }
`;

export type TooltipArrowVertical = "top" | "bottom";
export type TooltipArrowHorizontal = "left" | "right";

export const Container = styled.div<{
    $arrowVertical: TooltipArrowVertical;
    $arrowHorizontal: TooltipArrowHorizontal;
    $bottomArrowOffsetLeft?: number;
    $widthPx?: number;
    $animateIn?: boolean;
}>`
    padding: ${(props) => props.theme.spacing.small};
    gap: ${(props) => props.theme.spacing.small};
    background-color: ${(props) => props.theme.colors[props.theme.colorMode].background_inverse_Primary};
    border-radius: ${(props) => props.theme.cornerRadius.medium};
    width: ${(props) => (props.$widthPx != null ? `${props.$widthPx}px` : `${containerWidth}px`)};
    box-sizing: border-box;
    height: fit-content;
    display: flex;
    position: relative;

    ${(props) =>
        props.$animateIn &&
        css`
            transform-origin: ${(props.$bottomArrowOffsetLeft ?? 21) + arrowDimensions / 2}px
                ${props.$arrowVertical === "bottom" ? "100%" : "0"};
            animation: ${tooltipPopIn} ${tooltipAnimationDuration}ms ease-in-out both;

            @media (prefers-reduced-motion: reduce) {
                animation: none;
            }
        `}

    &:before {
        //arrow
        content: "";
        width: ${arrowDimensions}px;
        height: ${arrowDimensions}px;
        background-color: ${(props) => props.theme.colors[props.theme.colorMode].background_inverse_Primary};
        position: absolute;
        left: ${(props) => {
            if (!isEmpty(props.$bottomArrowOffsetLeft)) {
                return `${props.$bottomArrowOffsetLeft}px`;
            }
            return props.$arrowHorizontal === "left" ? "21px" : "inherit";
        }};
        right: ${(props) => {
            if (props.$bottomArrowOffsetLeft != null) {
                return "auto";
            }
            return props.$arrowHorizontal === "right" ? "21px" : "inherit";
        }};
        border-radius: 0 0 0 ${(props) => props.theme.cornerRadius.xxSmall};

        ${(props) =>
            props.$arrowVertical === "top"
                ? `
            top: 0;
            bottom: auto;
            transform: translateY(-47%) rotate(-45deg);
            clip-path: polygon(0% 0%, 100% 0%, 100% 100%);
        `
                : `
            bottom: 0;
            top: auto;
            transform: translateY(47%) rotate(-45deg);
            clip-path: polygon(0% 0%, 100% 100%, 0% 100%);
        `}
    }
`;

export const TooltipCloseIcon = styled(RoundCloseIcon)`
    background-color: transparent;
    height: ${tooltipCloseIconHeight}px;
    align-self: baseline;
`;
