import { css, keyframes } from "styled-components";

interface ShimmerOptions {
    /** e.g. "1.8s" */
    duration: string;
    /** sweep start, e.g. "0%" */
    from: string;
    /** sweep end, e.g. "105%" */
    to: string;
    /** sweep bar width (legacy default 10px; offer badge uses 40px) */
    width?: string;
    /** sweep bar height (legacy default 100%; header variants pin it to the title line-height) */
    height?: string;
    /** legacy default 0.7; offer badge uses 0.8 */
    opacity?: number;
}

// Mirrors the legacy core-css `@mixin shimmer(name, duration, from, to, ...)`.
// keyframes() generates a unique animation name per call site, so the raw global @keyframes
// copies (titleShimmer/benefitShimmer/offerBadgeShimmer) and their collision risk are gone.
export const shimmerCss = ({ duration, from, to, width = "10px", height = "100%", opacity = 0.7 }: ShimmerOptions) => css`
    position: relative;
    overflow: hidden;

    &:after {
        content: "";
        position: absolute;
        top: 0;
        width: ${width};
        height: ${height};
        opacity: ${opacity};
        transform: skewX(-40deg);
        background-color: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
        animation: ${keyframes`
            0% {
                left: ${from};
            }
            66%,
            100% {
                left: ${to};
            }
        `} ${duration} infinite;
        will-change: left;
    }
`;
