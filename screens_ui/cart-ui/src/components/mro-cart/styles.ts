import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types";

const TIGGER_TEXT_BOTTOM_BORDER = "1px";

export const CartHalfCardHeaderWrapper = styled.div(({ theme }) => ({
    display: "flex",
    padding: `${theme.spacing.large} ${theme.spacing.medium} ${theme.spacing.medium} ${theme.spacing.large}`,
    alignItems: "center",
}));

export const CartHeaderWrapper = styled.div<{ isAlignCenter: boolean; isCartV3?: boolean }>(
    ({ theme, isAlignCenter, isCartV3 = false }) => {
        let alignItems: "stretch" | "flex-start" | "center" = "center";
        if (isCartV3) {
            alignItems = "stretch";
        } else if (isAlignCenter) {
            alignItems = "flex-start";
        }

        return {
            display: "flex",
            flexDirection: isCartV3 ? "column" : "row",
            padding: `${theme.spacing.large} ${theme.spacing.medium} ${theme.spacing.small} ${theme.spacing.medium}`,
            alignItems,
            gap: isCartV3 ? theme.spacing.xSmall : undefined,
        };
    },
);

export const HeaderIdentityRow = styled.div({
    display: "flex",
    alignItems: "center",
    width: "100%",
});

export const ImageWrapper = styled.div<{ isMarginTop?: boolean; height: string; width: string }>(
    ({ theme, isMarginTop = false, height, width }) => ({
        height: height,
        width: width,
        marginRight: theme.spacing.xSmall,
        marginTop: isMarginTop ? theme.spacing.xxSmall : 0,
        "& > img": {
            borderRadius: theme.cornerRadius.xSmall,
        },
    }),
);

export const ButtonWrapper = styled.div(({ theme }) => ({
    paddingTop: theme.spacing.small,
    paddingBottom: `calc(var(--sab, 0px) + ${theme.spacing.x6})`,
    marginLeft: theme.spacing.medium,
    marginRight: theme.spacing.medium,
}));

export const NameWrapper = styled.div(({ theme }) => ({
    flex: 2,
    marginRight: theme.spacing.x6,
}));

export const SeparatorWrapper = styled.div(({ theme }) => ({
    padding: `0 ${theme.spacing.small}`,
    display: "flex",
}));

export const HalfCardSeparatorWrapper = styled.div(({ theme }) => ({
    width: "100%",
    height: "1px",
    background: theme.colors[theme.colorMode].background_Disabled,
}));

export const StyledText = styled(Text)<{ textColor?: keyof IColors }>(({ textColor, theme }) => ({
    color: textColor ? theme.colors[theme.colorMode][textColor] : theme.colors[theme.colorMode].text_Med_Emphasis,
    display: "flex",
    textDecoration: "underline",
}));

export const LexusSlaPill = styled(Text)<{ textColor?: keyof IColors }>(({ textColor, theme }) => ({
    color: textColor ? theme.colors[theme.colorMode][textColor] : theme.colors[theme.colorMode].text_High_Emphasis,
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    height: "22px",
    boxSizing: "border-box",
    padding: "0 8px",
    textDecoration: "underline",
}));

export const HeaderSlaLottie = styled.div({
    width: "120px",
    height: "30px",
    flexShrink: 0,
    marginLeft: "auto",
    "& button": {
        width: "100%",
        height: "100%",
        padding: 0,
    },
    "& svg": {
        width: "100%",
        height: "100%",
        display: "block",
    },
});

export const ExpressIconWrapper = styled.div(({ theme }) => ({
    marginRight: theme.spacing.xxSmall,
}));

export const SlaText = styled.div(({ theme }) => ({
    marginLeft: theme.spacing.xxSmall,
}));

export const RxName = styled.div<{ isMarginTop?: boolean }>(({ theme, isMarginTop = false }) => ({
    marginTop: isMarginTop ? theme.spacing.xxSmall : 0,
    display: "flex",
    alignItems: "center",
}));

export const TriggerTextContainer = styled(Text)<{ hideBorder?: boolean }>`
    display: inline-block;
    border-bottom: ${(props) =>
        props.hideBorder
            ? "none"
            : `${TIGGER_TEXT_BOTTOM_BORDER} dashed ${props.theme.colors.light.text_Med_Emphasis}`};
    text-decoration: ${(props) => (props.hideBorder ? "underline" : "none")};
`;

export const CommsText = styled(Text)(({ theme }) => ({
    marginRight: theme.spacing.xxSmall,
}));

export const RxNameText = styled(Text)<{ bottomMessagePresent?: boolean }>(
    ({ theme, bottomMessagePresent = false }) => ({
        marginTop: bottomMessagePresent ? 0 : theme.spacing.xxxSmall,
    }),
);
