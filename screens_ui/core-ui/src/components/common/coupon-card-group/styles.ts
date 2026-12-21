import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { getThemeAwareColor } from "@core-ui/helpers/ThemeColor";

// Local design constants (non-spacing sizes)
const LOTTIE_HEIGHT = "18px";
const LOTTIE_WIDTH = "35px";

export const LottieContainer = styled.div(() => ({
    height: LOTTIE_HEIGHT,
    width: LOTTIE_WIDTH,
}));

export const TitleContainer = styled.div(({ theme }) => ({
    width: "100%",
    display: "flex",
    alignItems: "center",
    marginBottom: theme.spacing.medium,
    // CartGroupHeader margin sits only on the title. In this row it
    // pulls the stars icon below the text center.
    "& > div": {
        marginBottom: 0,
    },
}));

export const CouponCardBanner = styled(Text)<{
    textColor?: string;
    borderColor?: string;
    bgColor?: string[];
}>(({ theme, textColor, borderColor, bgColor }) => {
    const resolvedTextColor = getThemeAwareColor(theme, textColor);
    const resolvedBorderColor = getThemeAwareColor(theme, borderColor);
    const gradientStart = bgColor?.[0] ? getThemeAwareColor(theme, bgColor[0]) : undefined;
    const gradientEnd = bgColor?.[1] ? getThemeAwareColor(theme, bgColor[1]) : undefined;

    return {
        margin: `0 ${theme.spacing.large} ${theme.spacing.xLarge}`,
        padding: `${theme.spacing.small} ${theme.spacing.medium}`,
        borderRadius: theme.cornerRadius.medium,
        ...(resolvedTextColor && { color: resolvedTextColor }),
        ...(resolvedBorderColor && { border: `1px solid ${resolvedBorderColor}` }),
        ...(gradientStart &&
            gradientEnd && {
                background: `linear-gradient(90deg, ${gradientStart} 0%, ${gradientEnd} 100%)`,
            }),
    };
});

export const GiftingCouponSectionFooterImage = styled.div<{ aspectRatio?: number }>(({ aspectRatio = 1, theme }) => ({
    width: "100%",
    height: `${aspectRatio}%`,
    marginBottom: theme.spacing.medium,
    marginTop: `calc(${theme.spacing.xSmall} * -1)`,
}));
