import styled from "styled-components";

export const EnterCodeButton = styled.button(({ theme }) => ({
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    height: theme.spacing.xxLarge,
    padding: `0 ${theme.spacing.x5}`,
    marginRight: theme.spacing.medium,
    border: `1px solid ${theme.colors[theme.colorMode].border_Tertiary}`,
    borderRadius: theme.cornerRadius.medium,
    background: "transparent",
    cursor: "pointer",
}));
