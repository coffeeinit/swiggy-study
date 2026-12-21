import styled, { css, keyframes } from "styled-components";

import { SAVINGS_PILL_BOUNCE_DELAY_MS, SAVINGS_PILL_BOUNCE_DURATION_MS, SAVINGS_PILL_BOUNCE_EASING } from "./constants";

const bounce = keyframes`
    0% {
        transform: scale(1);
    }
    30% {
        transform: scale(1.07);
    }
    60% {
        transform: scale(0.98);
    }
    80% {
        transform: scale(1.015);
    }
    100% {
        transform: scale(1);
    }
`;

export const AttentionFrame = styled.button<{ $play: boolean }>(
    ({ theme, $play }) => css`
        position: relative;
        overflow: hidden;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        cursor: pointer;
        border-radius: ${theme.cornerRadius.halfRounded};
        ${$play &&
        css`
            animation: ${bounce} ${SAVINGS_PILL_BOUNCE_DURATION_MS}ms ${SAVINGS_PILL_BOUNCE_EASING}
                ${SAVINGS_PILL_BOUNCE_DELAY_MS}ms 1;
        `}
        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    `,
);

