import styled, { keyframes, css } from "styled-components";

export const shimmerAnimation = keyframes`
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
`;

const clampWidthPercent = (widthPercent: number): number => Math.min(100, Math.max(0, widthPercent));

// Theme colours, not fixed greys, so the shimmer follows dark mode like payment-ui's
// InitalLoadingScreen does. A fixed light gradient flashes on dark payment pages.
export const gradientShimmerMixin = css`
    background: linear-gradient(
        90deg,
        ${({ theme }) => theme.colors[theme.colorMode].background_Tertiary} 0%,
        ${({ theme }) => theme.colors[theme.colorMode].background_Secondary} 52.08%,
        ${({ theme }) => theme.colors[theme.colorMode].background_Tertiary} 100%
    );
    background-size: 1000px 100%;
    animation: ${shimmerAnimation} 2s infinite linear;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

export const OrderContainer = styled.div`
    border-radius: 0 0 24px 24px;
    background: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    padding: 20px;
`;

export const SingleLine = styled.div`
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    &:last-child {
        margin-bottom: 0;
    }
`;

export const Circle = styled.div`
    ${gradientShimmerMixin}
    width: 20px;
    height: 20px;
    border-radius: 20px;
`;

export const LineShimmer = styled.div<{ widthPercent?: number }>`
    ${gradientShimmerMixin}
    width: ${({ widthPercent = 50 }) => clampWidthPercent(widthPercent)}%;
    height: 16px;
    margin-left: 18px;
`;

export const Square = styled.div`
    ${gradientShimmerMixin}
    width: 32px;
    height: 32px;
    border-radius: 8px;
`;

export const Rectangle = styled.div`
    ${gradientShimmerMixin}
    border-radius: 12px;
    height: 60px;
    margin: 0 16px;
`;

export const TitleShimmer = styled.div<{ widthPercent?: number }>`
    ${gradientShimmerMixin}
    height: 16px;
    margin: 46px 0 30px 20px;
    width: ${({ widthPercent = 30 }) => clampWidthPercent(widthPercent)}%;
`;

export const PaymentMethodContainer = styled.div`
    box-shadow: 0px 1px 16px rgba(0, 0, 0, 0.05);
    border-radius: 16px;
    margin: 16px;
    background: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    padding: 16px 0;

    &:last-child {
        margin-bottom: 5px;
    }
`;

export const PaymentMethodRow = styled.div`
    display: flex;
    flex: 1;
    padding: 21px 0;
    justify-content: space-evenly;
    align-items: center;

    &:first-child {
        padding-top: 5px;
    }

    &:last-child {
        padding-bottom: 5px;
        border-bottom: none;
    }
`;

export const Row = styled.div`
    display: flex;
    justify-content: space-between;
    margin: 20px 16px 20px 4px;
`;
