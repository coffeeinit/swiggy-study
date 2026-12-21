import styled from "styled-components";

export const ToolTipDetailsWrapper = styled.div<{ isEnableScroll: boolean }>(({ isEnableScroll = false }) => ({
    maxHeight: isEnableScroll ? "300px" : "none",
    overflowY: isEnableScroll ? "scroll" : "visible",
}));

export const TooltipDetailsContent = styled.div<{ isEnableScroll: boolean }>(({ isEnableScroll = false, theme }) => ({
    marginRight: isEnableScroll ? theme.spacing.medium : "0px",
}));
