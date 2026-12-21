import styled from "styled-components";

export const TabsRow = styled.div(({ theme }) => ({
    display: "flex",
    flexShrink: 0,
    background: theme.colors[theme.colorMode].background_Primary,
    borderBottom: `1px solid ${theme.colors[theme.colorMode].border_Tertiary}`,
}));

export const TabButton = styled.button(({ theme }) => ({
    flex: "1 1 0",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    alignSelf: "stretch",
    padding: `${theme.spacing.xSmall} 0 0`,
    border: "none",
    background: "transparent",
    cursor: "pointer",
}));

export const TabLabel = styled.span(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    marginBottom: theme.spacing.xSmall,
    padding: `0 ${theme.spacing.xSmall}`,
}));

export const TabIndicator = styled.span<{ $isSelected: boolean }>(({ theme, $isSelected }) => ({
    alignSelf: "stretch",
    height: theme.spacing.xxSmall,
    // NEW badge makes one label taller; keep both bars on the row bottom.
    marginTop: "auto",
    borderRadius: `${theme.cornerRadius.xSmall} ${theme.cornerRadius.xSmall} 0 0`,
    background: $isSelected ? theme.colors[theme.colorMode].text_Button_Secondary : "transparent",
}));

export const NewTagWrapper = styled.div(({ theme }) => ({
    marginLeft: theme.spacing.xSmall,
}));
