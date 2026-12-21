import styled from "styled-components";

export const Container = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    backgroundColor: theme.colors[theme.colorMode].background_Primary,
    margin: `${theme.spacing.medium} ${theme.spacing.medium} 0`,
    borderRadius: theme.cornerRadius.medium,

    ...(isCartV3 && {
        border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
        boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
        marginTop: 0,
    }),
}));
