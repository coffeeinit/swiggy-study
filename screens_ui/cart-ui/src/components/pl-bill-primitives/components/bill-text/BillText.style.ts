import styled from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

/** Passed to core-ui `replaceText()`; styled on `LabelText` so `{{img|}}` tokens sit inline with copy. */
export const INLINE_IMAGE_CLASS = "plBillTextInlineImage";

export const FreeTextLayout = styled.div<{ $background?: string }>(({ theme, $background }) => ({
    display: "flex",
    position: "relative",
    overflow: "hidden",
    margin: `${theme.spacing.medium} calc(${theme.spacing.medium} * -1) ${theme.spacing.xxSmall}`,
    padding: `${theme.spacing.xxSmall} ${theme.spacing.medium} calc(${theme.spacing.xxSmall} + 1px)`,
    ...($background ? { background: $background } : {}),
}));

export const ShimmerTextWrapper = styled.span({
    position: "relative",
    display: "inline-flex",
});

export const ShimmerTextContent = styled.span({
    position: "relative",
    zIndex: 1,
});

export const LabelText = styled(Text)({
    [`& img.${INLINE_IMAGE_CLASS}`]: {
        display: "inline-block",
        verticalAlign: "middle",
        objectFit: "contain",
        objectPosition: "left top",
    },
});
