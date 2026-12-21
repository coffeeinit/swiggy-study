import styled from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

export const Nudge = styled.div(({ theme }) => ({
    position: "relative",
    zIndex: 0,
    overflow: "hidden",
    padding: theme.spacing.small,
    margin: theme.spacing.xxSmall,
    marginBottom: 0,
    borderRadius: theme.cornerRadius.small,
}));

export const LockImage = styled.span(({ theme }) => ({
    position: "absolute",
    zIndex: -1,
    width: "74px",
    height: "74px",
    right: 0,
    bottom: `calc(${theme.spacing.xxSmall} * -1)`,
    display: "inline-flex",
    pointerEvents: "none",
}));

export const Content = styled.div<{ $inlineActions?: boolean }>(({ theme, $inlineActions }) => ({
    position: "relative",
    zIndex: 1,
    ...($inlineActions && {
        display: "flex",
        alignItems: "center",
        gap: theme.spacing.xSmall,
    }),
}));

export const NameRow = styled.div<{ $inlineActions?: boolean }>(({ theme, $inlineActions }) => ({
    display: "inline-block",
    width: "62%",
    marginBottom: $inlineActions ? 0 : theme.spacing.xxxSmall,
    ...($inlineActions && {
        flexShrink: 0,
    }),
}));

export const NameIcon = styled.span({
    display: "inline-block",
    verticalAlign: "sub",
    lineHeight: 0,
});

export const TitleText = styled(Text)({
    display: "inline",
});

export const TemplateTitle = styled.div({
    display: "inline-flex",
    alignItems: "center",
});

// Shrink-wraps the template title so the border line below matches the title width
export const TemplateTitleBlock = styled.div({
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "stretch",
});

export const TitleBorderLine = styled.div(({ theme }) => ({
    background: "linear-gradient(90deg, rgba(243, 108, 86, 0.50) 0%, rgba(243, 108, 86, 0.00) 100%)",
    height: theme.spacing.xxxSmall,
    width: "100px",
}));

export const AnimatedTemplateTitle = styled.div(({ theme }) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: theme.spacing.xxxSmall,
}));

export const BottomRow = styled.div<{ $inlineActions?: boolean }>(({ $inlineActions }) => ({
    display: "flex",
    alignItems: $inlineActions ? "center" : "flex-start",
    justifyContent: $inlineActions ? "flex-end" : "space-between",
    ...($inlineActions
        ? {
              flex: 1,
              minWidth: 0,
          }
        : {
              width: "100%",
          }),
}));

export const DescriptionSlot = styled.div({
    flex: 1,
    minWidth: 0,
});

export const DescriptionButton = styled.button({
    flex: 1,
    minWidth: 0,
    padding: 0,
    border: "none",
    background: "transparent",
    textAlign: "left",
    font: "inherit",
});

export const LastWord = styled.span({
    whiteSpace: "nowrap",
});

export const Chevron = styled.span(({ theme }) => ({
    display: "inline-block",
    marginLeft: theme.spacing.xxxSmall,
    lineHeight: 1,
    verticalAlign: "middle",
}));

export const PriceRow = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    alignSelf: "center",
    flexShrink: 0,
    minWidth: "45px",
    marginTop: theme.spacing.xxxSmall,
    textAlign: "right",
}));

export const CtaButton = styled.button(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    flexShrink: 0,
    width: "64px",
    height: "28px",
    marginLeft: theme.spacing.xSmall,
    marginRight: `calc(${theme.spacing.xxSmall} * -1)`,
    padding: 0,
    borderRadius: theme.cornerRadius.xSmall,
    border: `1px solid ${theme.colors[theme.colorMode].border_Subtle_Secondary}`,
    background: theme.colors[theme.colorMode].background_Primary,
}));

export const DescriptionText = styled(Text)({
    display: "inline",
});
