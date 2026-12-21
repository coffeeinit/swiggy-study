import styled, { css } from "styled-components";

// dls
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { default as Svg12 } from "@swiggy-private/dls-web-icons/dist/web/generic/chevronRight/12";

// test ids
import { TURBO_STRIP_TEST_IDS } from "@swiggy-private/payment-test-ids";

// animations
import { OSCILLATE, SLIDE_STRIP, SLIDE_UP, SLIDE_DOWN } from "./animations";
import AriaHidden from "@core-ui/components/accessibility/aria-hidden/AriaHidden";
import {
    ANIMATION_DURATION,
    CALLOUT_POINTER_WIDTH_PX,
    CALLOUT_POINTER_HEIGHT_PX,
    CALLOUT_POINTER_BOTTOM_OFFSET_PX,
    CALLOUT_POINTER_OFFSET_FROM_PAY_USING_PX,
} from "./constants";
import { getCodFeatureStripGradient } from "./utils";
import { TurboStripType } from "@core-ui/interfaces/Turbo";

export const StripText = styled(Text).attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.STRIP_MSG,
})<{ type: TurboStripType; $isCODStripFeature?: boolean }>`
    ${({ type, $isCODStripFeature }) =>
        type !== TurboStripType.STATIC_INVERSE &&
        !$isCODStripFeature &&
        css`
            margin-left: ${({ theme }) => theme.spacing.xSmall};
        `}
    color: ${({ theme }) => theme.colors[theme.colorMode].text_High_Emphasis};

    ${({ type }) =>
        type === TurboStripType.STATIC_INVERSE &&
        css`
            color: ${({ theme }) => theme.colors[theme.colorMode].primary_Accent};
        `}

    ${({ $isCODStripFeature }) =>
        $isCODStripFeature &&
        css`
            color: ${({ theme }) => theme.colors[theme.colorMode].special_primary};
        `}
`;

export const AnimatedTextContainer = styled.div<{ isAnimating?: boolean; $isCODStripFeature?: boolean }>`
    overflow: hidden;
    height: 18px;
    position: relative;

    ${({ $isCODStripFeature }) =>
        !$isCODStripFeature &&
        css`
            margin-left: ${({ theme }) => theme.spacing.xSmall};
        `}
`;

const getTransformY = ({ isActive, isExiting }: { isActive: boolean; isExiting: boolean }) => {
    if (isActive) return "0";
    if (isExiting) return "-100%";
    return "100%";
};

const getAnimation = ({ isActive, isExiting }: { isActive: boolean; isExiting: boolean }) => {
    if (isActive) {
        return css`
            ${SLIDE_DOWN} ${ANIMATION_DURATION}ms ease-out forwards
        `;
    }
    if (isExiting) {
        return css`
            ${SLIDE_UP} ${ANIMATION_DURATION}ms ease-out forwards
        `;
    }
    return "none";
};

export const AnimatedText = styled(Text).attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.ANIMATED_TEXT,
})<{ isActive: boolean; isExiting: boolean }>`
    position: absolute;
    width: 100%;
    top: 0;
    left: 0;
    animation: ${getAnimation};
    white-space: nowrap;
    opacity: ${({ isActive, isExiting }) => (isActive || isExiting ? 1 : 0)};
    transform: translateY(${getTransformY});
`;

export const InfoWrapper = styled.div`
    display: flex;
    align-items: center;
    flex-grow: 1;
    min-width: 0;
`;

export const StripWrapperParent = styled.div<{
    type?: TurboStripType;
    $isCODStripFeature?: boolean;
}>`
    position: relative;

    ${({ type }) =>
        type === TurboStripType.DYNAMIC_SPLIT_PAY_INFO &&
        css`
            padding: ${({ theme }) => theme.spacing.xxSmall};
        `}

    ${({ $isCODStripFeature }) =>
        $isCODStripFeature &&
        css`
            padding: ${({ theme }) => `${theme.spacing.xxSmall} ${theme.spacing.xxSmall} 0 0`};
            border-radius: ${({ theme }) => `${theme.cornerRadius.large} ${theme.cornerRadius.large} 0 0`};
        `}

    ${({ $isCODStripFeature }) =>
        $isCODStripFeature &&
        css`
            container-type: inline-size;

            &::before {
                content: "";
                position: absolute;
                left: ${({ theme }) => `calc(${theme.spacing.large} + ${CALLOUT_POINTER_OFFSET_FROM_PAY_USING_PX}px)`};
                bottom: ${CALLOUT_POINTER_BOTTOM_OFFSET_PX}px;
                width: ${CALLOUT_POINTER_WIDTH_PX}px;
                height: ${CALLOUT_POINTER_HEIGHT_PX}px;
                background-repeat: no-repeat;
                background-size: ${({ theme }) => `calc(100cqw - 2 * ${theme.spacing.xxSmall}) 100%`};
                background-position: ${({ theme }) =>
                    `calc(-1 * (${theme.spacing.large} + ${CALLOUT_POINTER_OFFSET_FROM_PAY_USING_PX}px - ${theme.spacing.xxSmall})) 0`};
                clip-path: polygon(0 0, 100% 0, 50% 100%);
                z-index: 3;
                pointer-events: none;
                background-image: ${getCodFeatureStripGradient()};
            }
        `}
`;

export const StripWrapper = styled.div.attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.WRAPPER,
})<{ isTurboV2?: boolean; type?: TurboStripType; isTurbo?: boolean; $isCODStripFeature?: boolean }>`
    background-color: ${({ theme }) => theme.colors[theme.colorMode].background_Secondary};
    padding: ${({ theme, $isCODStripFeature }) =>
        $isCODStripFeature
            ? `${theme.spacing.xSmall} ${theme.spacing.medium} ${theme.spacing.xSmall} ${theme.spacing.small}`
            : `${theme.spacing.xSmall} ${theme.spacing.medium}`};
    position: relative;
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis};
    overflow: hidden;
    margin: ${({ theme }) => theme.spacing.xxSmall};
    margin-bottom: 0;
    border-radius: ${({ theme }) =>
        `${theme.spacing.medium} ${theme.spacing.medium} ${theme.spacing.xxxSmall} ${theme.spacing.xxxSmall}`};

    ${({ isTurboV2 }) =>
        isTurboV2 &&
        css`
            border-radius: 0;
        `}

    ${({ type }) =>
        type === TurboStripType.STATIC_INVERSE &&
        css`
            background: linear-gradient(
                -90deg,
                ${({ theme }) => theme.colors[theme.colorMode].background_Primary} -70.01%,
                ${({ theme }) => theme.colors[theme.colorMode].rain_Sub} 101.74%
            );
            border-radius: 0;
            border-top: 1px solid ${({ theme }) => theme.colors[theme.colorMode].border_Tertiary};
            margin: -${({ theme }) => theme.spacing.medium} -${({ theme }) => theme.spacing.medium}
                ${({ theme }) => theme.spacing.medium} -${({ theme }) => theme.spacing.medium};
        `}

    ${({ isTurbo }) =>
        isTurbo &&
        css`
            margin: 0;
        `}

    ${({ type }) =>
        type === TurboStripType.DYNAMIC_SPLIT_PAY_INFO &&
        css`
            border-radius: ${({ theme }) =>
                `${theme.spacing.medium} ${theme.spacing.medium} ${theme.spacing.xxxSmall} ${theme.spacing.xxxSmall}`};
        `}

    ${({ $isCODStripFeature }) =>
        $isCODStripFeature &&
        css`
            background: ${getCodFeatureStripGradient()};
        `}
`;

export const StripContent = styled.div`
    display: flex;
    align-items: center;
    z-index: 2;
    justify-content: space-between;
    position: relative;
`;

export const RightContent = styled.div`
    display: flex;
    position: relative;
    animation: ${OSCILLATE} 1s ease-out infinite;
`;

export const Strip = styled.div`
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: ${(props) => props.theme.spacing.large};
    background-color: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    transform: rotate(62deg);
    animation: ${SLIDE_STRIP} 4s cubic-bezier(0.65, 0, 0.35, 1) 3;
    box-shadow: 0 0 20px 8px rgb(255 255 255 / 97%);
    z-index: 2;
    filter: ${(props) => `blur(${props.theme.spacing.xxSmall})`};
    opacity: 0.6;
`;

export const Chevron = styled(Svg12).attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.RIGHT_ARROW,
})<{ $isCODStripFeature?: boolean; type?: TurboStripType }>`
    fill: unset;
    position: absolute;
    left: -7px;
    & > path {
        fill-opacity: 0.4;
        ${({ $isCODStripFeature }) =>
            $isCODStripFeature &&
            css`
                fill: ${({ theme }) => theme.colors[theme.colorMode].special_primary};
            `}
    }
`;

export const AriaHiddenAnimatedText = styled(AriaHidden)`
    flex-grow: 1;
`;

export const CtaTextWrapper = styled(Text).attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.CTA_TEXT,
})`
    background-color: ${({ theme }) => theme.colors[theme.colorMode].primary_Accent};
    padding: ${({ theme }) => `5px ${theme.spacing.small}`};
    border-radius: ${({ theme }) => `${theme.cornerRadius.halfRounded}`};
    border: 1px solid ${({ theme }) => theme.colors[theme.colorMode].divider};
    max-width: fit-content;
    margin: 0 0 0 ${({ theme }) => theme.spacing.small};
`;

export const CalloutInfoButton = styled.div.attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.CALLOUT_INFO_ICON,
})`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    margin: 0 0 0 ${({ theme }) => theme.spacing.xxSmall};
    border: none;
    background: transparent;
    cursor: pointer;
    line-height: 0;
    flex-shrink: 0;
    width: 12px;
    height: 12px;

    & svg {
        width: 15px;
        height: 15px;
    }
`;

export const CalloutTooltipAnchor = styled.div`
    position: relative;
    display: inline-flex;
    align-items: center;
`;

export const CalloutTooltipPosition = styled.div<{
    $top: number;
    $left: number;
    $width: number;
    $transform: string;
}>`
    position: absolute;
    z-index: 10;
    pointer-events: auto;
    top: ${({ $top }) => `${$top}px`};
    left: ${({ $left }) => `${$left}px`};
    width: ${({ $width }) => `${$width}px`};
    transform: ${({ $transform }) => $transform};
`;

export const CalloutPointer = styled.div.attrs({
    "data-testid": TURBO_STRIP_TEST_IDS.CALLOUT_POINTER,
    "aria-hidden": true,
})`
    display: none;
`;
