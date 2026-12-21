import styled, { css } from "styled-components";

export const Container = styled.div<{ isLastCouponInGroup: boolean; isCartV3: boolean }>`
    padding: 0 ${(props) => props.theme.spacing.large};
    margin-bottom: calc(${(props) => props.theme.spacing.xSmall} * -1);

    ${(props) =>
        props.isLastCouponInGroup &&
        css`
            margin-bottom: calc(${(props) => props.theme.spacing.xLarge} + ${(props) => props.theme.spacing.xxSmall});
        `}

    ${(props) =>
        props.isCartV3 &&
        css`
            box-shadow: ${({ theme }) => theme.elevation[theme.colorMode].one_Label.boxShadow};
            margin-left: ${(props) => props.theme.spacing.large};
            margin-right: ${(props) => props.theme.spacing.large};
            padding: 0;
            border-radius: ${(props) => props.theme.cornerRadius.medium};
        `}
`;
