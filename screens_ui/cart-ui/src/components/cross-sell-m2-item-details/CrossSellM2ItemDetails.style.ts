import styled, { DefaultTheme } from "styled-components";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

interface IStyles {
    theme: DefaultTheme;
    imageId?: string;
}

const IMAGE_CONTAINER_HEIGHT = 252;
const IMAGE_CONTAINER_HEIGHT_SNACCV2 = 385;

export const TextContainer = styled.div<IStyles>(({ theme, imageId }) => ({
    display: "flex",
    margin: imageId
        ? `${theme.spacing.large} ${theme.spacing.xLarge} 0 ${theme.spacing.xLarge}`
        : `calc(${theme.spacing.small} * 5) ${theme.spacing.xLarge} 0 ${theme.spacing.xLarge}`,
}));

export const ImageContainer = styled.div<{ isSnaccStorefrontV2?: boolean }>(({ isSnaccStorefrontV2 = false }) => ({
    width: "100%",
    height: isSnaccStorefrontV2 ? `${IMAGE_CONTAINER_HEIGHT_SNACCV2}px` : `${IMAGE_CONTAINER_HEIGHT}px`,
    overflow: "hidden",
}));

export const StyledImage = styled(Image)<{ isSnaccStorefrontV2?: boolean }>(({ isSnaccStorefrontV2 = false }) => {
    return {
        ...(isSnaccStorefrontV2 && {
            transform: "scale(1.6)",
            "transform-origin": "center",
        }),
    };
});

export const IconContainer = styled.span`
    margin-top: 3px;
`;

export const Name = styled(Text)(({ theme }) => {
    return {
        marginLeft: `${theme.spacing.xSmall}`,
    };
});

export const TextInternal = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
`;

// With a footer, the footer owns the bottom safe-area inset.
export const Description = styled(Text)<{ $hasFooter?: boolean }>(({ theme, $hasFooter }) => {
    const bottomMargin = $hasFooter ? theme.spacing.xLarge : `calc(var(--sab, 4px) + ${theme.spacing.xLarge})`;
    return {
        margin: `${theme.spacing.xSmall} ${theme.spacing.xLarge} ${bottomMargin} ${theme.spacing.xLarge}`,
    };
});

export const BasePriceContainer = styled(Text)`
    text-decoration: line-through;
    text-decoration-line: line-through;

    margin-right: ${(props) => props.theme.spacing.xxSmall};
`;

export const FlexContainer = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
`;

export const Footer = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.medium,
    padding: `${theme.spacing.medium} ${theme.spacing.xLarge} calc(var(--sab, 4px) + ${theme.spacing.medium})`,
    boxShadow: theme.elevation[theme.colorMode].skim.boxShadow,
}));

export const FooterPrices = styled.div({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
});

export const FooterPriceText = styled(Text)<{ $isStrikeThrough?: boolean }>(({ $isStrikeThrough, theme }) => ({
    textDecoration: $isStrikeThrough ? "line-through" : "none",
    marginTop: $isStrikeThrough ? "0" : `-${theme.spacing.xxxSmall}`,
}));
