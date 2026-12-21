import styled from "styled-components";

export const Wrapper = styled.div(({ theme }) => ({
    margin: `${theme.spacing.x20} ${theme.spacing.medium} ${theme.spacing.empty}`,
    padding: `${theme.spacing.empty} ${theme.spacing.xSmall}`,
}));

export const Container = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.small,
    paddingBottom: 0,
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
}));

export const TextColumn = styled.div({
    display: "flex",
    flexDirection: "column",
    gap: "1px",
    flex: 1,
    minWidth: 0,
});

export const ToggleWrapper = styled.div({
    flexShrink: 0,
});

export const Divider = styled.div(({ theme }) => ({
    width: "100%",
    height: 1,
    background: theme.colors[theme.colorMode].border_Tertiary,
    marginTop: theme.spacing.medium,
}));
