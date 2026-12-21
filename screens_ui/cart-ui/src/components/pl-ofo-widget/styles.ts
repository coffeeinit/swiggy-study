import styled from "styled-components";
import { CardContainer } from "@swiggy-private/dls-web-core/dist/components/CardContainer";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

const OFO_ICON_SIZE = "20px";

export const WidgetCard = styled(CardContainer)(({ theme }) => ({
    margin: `${theme.spacing.medium}`,
    padding: theme.spacing.medium,
    border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
    boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
}));

export const Container = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.small,
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
}));

export const ContentRow = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    gap: theme.spacing.small,
    flex: 1,
    minWidth: 0,
}));

export const IconWrapper = styled.div({
    width: OFO_ICON_SIZE,
    height: OFO_ICON_SIZE,
    alignSelf: "flex-start",
});

export const WidgetIcon = styled(Image)({
    width: OFO_ICON_SIZE,
    height: OFO_ICON_SIZE,
    objectFit: "contain",
});

export const TextColumn = styled.div({
    display: "flex",
    flexDirection: "column",
    gap: "1px",
    flex: 1,
    minWidth: 0,
});

export const CtaColumn = styled.div({
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
});

export const ChevronWrapper = styled.div(({ theme }) => ({
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: theme.colors[theme.colorMode].text_Low_Emphasis,
    marginTop: theme.spacing.xxSmall,
}));
