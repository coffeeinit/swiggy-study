import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import { LEXUS_BACK_BUTTON_SIZE } from "./constants";

export const Bar = styled.header(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    gap: theme.spacing.xSmall,
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
    padding: `${theme.spacing.xSmall} ${theme.spacing.medium}`,
    background: theme.colors[theme.colorMode].background_Secondary,
}));

export const BackButton = styled.button(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: LEXUS_BACK_BUTTON_SIZE,
    height: LEXUS_BACK_BUTTON_SIZE,
    flexShrink: 0,
    border: theme.colors[theme.colorMode].border_Inverse_Primary,
    borderRadius: "50%",
    background: theme.colors[theme.colorMode].background_Primary,
    cursor: "pointer",
    boxShadow: "2px 2px 4px 0 rgba(0, 0, 0, 0.05)",
    marginRight: theme.spacing.xxSmall,
}));

export const AddressButton = styled.button<{ $isClickable: boolean }>(({ $isClickable }) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    flex: "1 1 0",
    width: 0,
    minWidth: 0,
    overflow: "hidden",
    border: 0,
    padding: 0,
    background: "transparent",
    textAlign: "left",
    cursor: $isClickable ? "pointer" : "default",
}));

export const AddressTitleRow = styled.span({
    display: "flex",
    alignItems: "center",
    gap: "4px",
    width: "100%",
    minWidth: 0,
    overflow: "hidden",
});

export const AddressLine = styled.span(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    gap: "2px",
    width: "100%",
    minWidth: 0,
    marginTop: theme.spacing.xxxSmall,
    overflow: "hidden",
}));

export const AddressText = styled(Text)({
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
});

export const ChevronSlot = styled.span({
    display: "flex",
    flexShrink: 0,
});

export const SavingsSlot = styled.div({
    flexShrink: 0,
});
