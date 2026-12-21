// deps
import styled from "styled-components";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

export const CartPMMContainer = styled.div(({ theme }) => ({
    // matches the other cart fold widgets: no top gap, own bottom gap, so the banner
    // keeps even spacing wherever the BE places it in the widget sequence
    margin: `${theme.spacing.empty} ${theme.spacing.medium} ${theme.spacing.medium}`,
}));

export const CartPMMBanner = styled.div<{ aspectRatio: number; isLoading?: boolean }>(({ aspectRatio, isLoading, theme }) => {
    // same side inset as CartPMMContainer margin — layout width, not CDN cloudinaryWidth
    const bannerWidth = `calc(100vw - 2 * ${theme.spacing.medium})`;

    return {
        display: "flex",
        width: bannerWidth,
        height: `calc((100vw - 2 * ${theme.spacing.medium}) / ${aspectRatio})`,
        aspectRatio: `${aspectRatio}`,
        borderRadius: theme.cornerRadius.medium,
        overflow: "hidden",
        cursor: isLoading ? "default" : "pointer",
        backgroundColor: isLoading ? theme.colors.background_Primary : "transparent",
    };
});

export const CartPMMImage = styled(Image)({
    display: "block",
    width: "100%",
    height: "100%",
});

export const CartPMMLottie = styled.div({
    display: "flex",
    width: "100%",
});
