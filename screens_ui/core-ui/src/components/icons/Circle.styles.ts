import styled, { keyframes } from "styled-components";

const RIPPLE_LAYER_WIDTH_PX = 28;

/** Matches filled circle diameter (r = 4.5 → 9px) */
const RIPPLE_RING_SIZE_PX = 9;

const RIPPLE_DURATION_S = 5;
const RIPPLE_RING_COUNT = 2;
const RIPPLE_ACTIVE_FRACTION = 0.4;

const rippleActiveEndPercent = RIPPLE_ACTIVE_FRACTION * 100;

const timelineCircleRipple = keyframes`
    0% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0.55;
    }
    ${rippleActiveEndPercent}% {
        transform: translate(-50%, -50%) scale(2.85);
        opacity: 0;
    }
    ${rippleActiveEndPercent + 0.01}%,
    100% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0;
    }
`;

export const AnimatedCircleRoot = styled.div<{ $height: number }>`
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${RIPPLE_LAYER_WIDTH_PX}px;
    height: ${({ $height }) => $height}px;
    flex-shrink: 0;
    line-height: 0;
    overflow: visible;

    & > svg {
        position: relative;
        z-index: 2;
    }
`;

export const RippleRing = styled.span<{ $color: string; $index: number }>`
    position: absolute;
    left: 50%;
    top: 50%;
    width: ${RIPPLE_RING_SIZE_PX}px;
    height: ${RIPPLE_RING_SIZE_PX}px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
    animation: ${timelineCircleRipple} ${RIPPLE_DURATION_S}s ease-out infinite;
    animation-delay: ${({ $index }) => ($index * RIPPLE_DURATION_S) / RIPPLE_RING_COUNT}s;
    pointer-events: none;
    z-index: 1;
`;

export const RIPPLE_RING_INDICES = Array.from({ length: RIPPLE_RING_COUNT }, (_, index) => index);
