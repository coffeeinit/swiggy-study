//deps
import { SuperButton as Button } from "@swiggy-private/dls-web-core/dist/components/SuperButton";
import styled from "styled-components";

export const DeliveryRendererCartGroupContainer = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    margin: `${theme.spacing.medium} ${theme.spacing.medium} 0`,
    position: "relative",
    borderRadius: theme.cornerRadius.medium,

    ...(isCartV3 && {
        border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
        boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
    }),
}));

export const ToastActionButtonWrapper = styled.div(() => ({
    marginLeft: "auto",
}));

export const ToastActionButton = styled(Button)(({ theme }) => ({
    padding: `${theme.spacing.xSmall} ${theme.spacing.small}`,
    border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Secondary}`,
    borderRadius: theme.spacing.large,
    background: theme.colors[theme.colorMode].border_Inverse_Tertiary,
}));
