// deps
import styled from "styled-components";

export const SavingsSectionWrapper = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    marginTop: theme.spacing.medium,
    borderRadius: theme.cornerRadius.medium,
    marginLeft: theme.spacing.medium,
    marginRight: theme.spacing.medium,

    ...(isCartV3 && {
        border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
        boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
    }),
}));
