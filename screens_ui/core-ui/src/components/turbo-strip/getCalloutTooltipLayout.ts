import { CALLOUT_TOOLTIP_WIDTH_PX } from "./constants";

const ARROW_OFFSET_RATIO = 190 / 265;
const ARROW_SIZE_PX = 12;
const GAP_PX = 14;
const VIEWPORT_PADDING_PX = 16;

export type CalloutTooltipLayout = {
    top: number;
    left: number;
    width: number;
    transform: string;
    widthPx: number;
    bottomArrowOffsetLeft: number;
};

export function getCalloutTooltipLayout(anchor: HTMLElement, container: HTMLElement): CalloutTooltipLayout {
    const anchorRect = anchor.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const width = CALLOUT_TOOLTIP_WIDTH_PX;
    const bottomArrowOffsetLeft = Math.round(width * ARROW_OFFSET_RATIO);
    const iconCenterX = anchorRect.left + anchorRect.width / 2;
    const preferredLeft = iconCenterX - bottomArrowOffsetLeft - ARROW_SIZE_PX / 2 - containerRect.left;
    const maxLeft = containerRect.width - width - VIEWPORT_PADDING_PX;
    const left = Math.max(VIEWPORT_PADDING_PX, Math.min(preferredLeft, maxLeft));
    const top = anchorRect.top - containerRect.top - GAP_PX;

    return {
        top,
        left,
        width,
        transform: "translateY(-100%)",
        widthPx: width,
        bottomArrowOffsetLeft,
    };
}
