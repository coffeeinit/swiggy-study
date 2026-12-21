import styled from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import { NAME_ICON_SIZE_PX } from "./constants";

export const NameBlock = styled.div({
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
});

export const NameContainer = styled.div({
    position: "relative",
});

export const NameIcon = styled.span(({ theme }) => ({
    display: "inline-flex",
    position: "absolute",
    top: theme.spacing.xxxSmall,
    left: 0,
}));

export const NameText = styled(Text)({
    [`${NameIcon} + &`]: {
        textIndent: `${NAME_ICON_SIZE_PX + 4}px`,
    },
});

const customisationChipBase = {
    display: "flex",
    overflow: "hidden",
    whiteSpace: "nowrap",
} as const;

export const Customisation = styled.div(customisationChipBase);

export const CustomisationButton = styled.button(customisationChipBase, {
    background: "none",
    border: "none",
    padding: 0,
    margin: 0,
    font: "inherit",
    textAlign: "left",
    cursor: "pointer",
});

export const CustomisationText = styled(Text)(({ theme }) => ({
    overflow: "hidden",
    textOverflow: "ellipsis",
    marginRight: theme.spacing.xxSmall,
}));

export const CustomisationIcon = styled.span(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    marginTop: theme.spacing.xxxSmall,
}));
