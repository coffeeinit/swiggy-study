import type { CSSProperties } from "react";
import styled from "styled-components";

const SCROLLED_TABS_BOX_SHADOW = "0px 8px 8px -8px rgba(27, 30, 36, 0.08)";

export const ObserverNoWidthStyles: CSSProperties = {
    width: "0px",
    height: "0px",
};

export const TabbedListingTabs = styled.div<{ $isScrolled: boolean }>(({ theme, $isScrolled }) => ({
    flexShrink: 0,
    position: "relative",
    zIndex: theme.elevation[theme.colorMode].skim.zIndex,
    boxShadow: $isScrolled ? SCROLLED_TABS_BOX_SHADOW : "none",
}));

export const TabbedListingLayout = styled.div({
    display: "flex",
    flexDirection: "column",
    height: "100%",
    minHeight: 0,
});

export const TabbedListingScroll = styled.div<{ $isEmpty: boolean }>(({ theme, $isEmpty }) => ({
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    ...($isEmpty ? { display: "flex", flexDirection: "column" } : { paddingTop: theme.spacing.medium }),
}));