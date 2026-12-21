import styled, { DefaultTheme } from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { GradientColorType } from "@super-ui/interfaces/SwiggyOne";

// Legacy: high pill #ddfbef / text #1ba672 (= positive), low pill #fff0cd (= warning_Sub) / text #d07d00 (= warning)
// DLS-GAP: green7 (#DDFBEF) exists in dls-web-common tokens but is not mapped into Base theme.colors — token request filed
const pillColorVisibilityHigh = "#ddfbef";

const textColorByVisibility = (colorType: GradientColorType, theme: DefaultTheme): string | undefined => {
    if (colorType.isHigh) {
        return theme.colors[theme.colorMode].positive;
    }
    if (colorType.isLow) {
        return theme.colors[theme.colorMode].warning;
    }
    return undefined;
};

const pillColorByVisibility = (colorType: GradientColorType, theme: DefaultTheme): string | undefined => {
    if (colorType.isHigh) {
        // DLS-GAP: green7 #DDFBEF unmapped in Base theme.colors; light literal kept
        return pillColorVisibilityHigh;
    }
    if (colorType.isLow) {
        return theme.colors[theme.colorMode].warning_Sub;
    }
    return undefined;
};

export const Container = styled.div({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "flex-end",
});

export const PillContainer = styled.div<{ colorType: GradientColorType }>(({ theme, colorType }) => ({
    height: theme.spacing.xLarge,
    padding: `${theme.spacing.xxSmall} ${theme.spacing.xSmall}`,
    borderRadius: theme.cornerRadius.xSmall,
    backgroundColor: pillColorByVisibility(colorType, theme),
    color: textColorByVisibility(colorType, theme),
}));

export const DeliveryCount = styled(Text)<{ colorType: GradientColorType }>(({ theme, colorType }) => ({
    marginRight: theme.spacing.xxSmall,
    display: "inline-block",
    color: textColorByVisibility(colorType, theme),
}));

export const DeliveryCountText = styled(Text)<{ colorType: GradientColorType }>(({ theme, colorType }) => ({
    display: "inline-block",
    color: textColorByVisibility(colorType, theme),
}));

export const SubText = styled(Text)<{ colorType: GradientColorType }>(({ theme, colorType }) => ({
    marginTop: theme.spacing.xxSmall,
    textTransform: "uppercase",
    color: textColorByVisibility(colorType, theme),
}));
