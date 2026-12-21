import styled from "styled-components";
import { CartGroupContainer } from "@swiggy-private/cart-ui";

interface IStyles {
    isCollapsible?: boolean;
    isCartV3?: boolean;
}

export const BillDetailCartGroupContainer = styled(CartGroupContainer)<IStyles>(
    ({ theme, isCollapsible, isCartV3 }) => ({
        position: "relative",
        padding: isCollapsible
            ? `${theme.spacing.medium} ${theme.spacing.medium} ${theme.spacing.small} ${theme.spacing.medium} !important`
            : `${theme.spacing.small} ${theme.spacing.medium} ${theme.spacing.large} !important`,
        boxShadow: "none !important",

        ...(isCartV3 && {
            border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
            boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08) !important",
        }),
    }),
);
