const CONTENT_EXTRA_PADDING_BOTTOM = 60;
const TOING_FOOTER_BANNER_EXTRA_BOTTOM_PADDING = 14;

export interface ToingContentExtraBottomPaddingParams {
    isEmptyCart?: boolean;
    isCartError?: boolean;
    useCompactFooterScrollPadding?: boolean;
}

export function getToingContentExtraBottomPadding({
    isEmptyCart,
    isCartError,
    useCompactFooterScrollPadding,
}: ToingContentExtraBottomPaddingParams): number {
    if (isEmptyCart || isCartError) {
        return 0;
    }
    if (useCompactFooterScrollPadding) {
        return TOING_FOOTER_BANNER_EXTRA_BOTTOM_PADDING;
    }
    return CONTENT_EXTRA_PADDING_BOTTOM;
}
