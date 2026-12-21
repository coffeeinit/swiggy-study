import styled from "styled-components";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import type { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export const SlicersScrollRow = styled.div(({ theme }) => ({
    display: "flex",
    overflowX: "auto",
    overflowY: "hidden",
    scrollbarWidth: "none",
    WebkitOverflowScrolling: "touch",
    // overflow clips the lifted shadow (0 4px 8px). Padding keeps it inside the row; margins keep the chips and the gap below where they were.
    paddingTop: theme.spacing.xSmall,
    paddingBottom: theme.spacing.medium,
    paddingLeft: theme.spacing.medium,
    marginTop: `-${theme.spacing.xSmall}`,
    marginBottom: theme.spacing.xxSmall,

    "& > *": {
        flexShrink: 0,
        marginRight: theme.spacing.xSmall,
    },
    "& > *:last-child": {
        marginRight: 0,
    },
    // Right padding of a scrolling flex row is ignored by browsers, so the last chip would sit flush against
    // the screen edge. A trailing spacer is always part of the scroll width, so the page's right padding is kept.
    "&::after": {
        content: '""',
        flex: `0 0 ${theme.spacing.medium}`,
    },
}));

interface SlicerChipProps {
    bgColor: keyof IColors;
    borderColor: keyof IColors;
    hasShadow: boolean;
}

export const SlicerChip = styled.button<SlicerChipProps>(({ theme, bgColor, borderColor, hasShadow }) => ({
    display: "flex",
    alignItems: "center",
    height: theme.spacing.xxLarge,
    padding: `0 ${theme.spacing.small}`,
    borderRadius: theme.cornerRadius.xSmall,
    border: `1px solid ${theme.colors[theme.colorMode][borderColor]}`,
    background: theme.colors[theme.colorMode][bgColor],
    boxShadow: hasShadow ? theme.elevation[theme.colorMode].lifted.boxShadow : "none",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "background-color 0.1s ease-in, border-color 0.1s ease-in",

    "&:disabled": {
        cursor: "default",
    },
}));

// Double the class (&&) so this wins over the DLS Image's own background regardless of stylesheet injection order.
export const SlicerLogo = styled(Image)({
    "&&": {
        backgroundColor: "transparent",
    },
});

interface SlicerIconProps {
    /** Which side of the title the icon sits on; the gap is put on the icon itself. */
    position: "leading" | "trailing";
}

export const SlicerIcon = styled.span<SlicerIconProps>(({ theme, position }) => ({
    display: "flex",
    ...(position === "leading" ? { marginRight: theme.spacing.x3 } : { marginLeft: theme.spacing.x3 }),
    alignItems: "center",
    justifyContent: "center",
    width: theme.spacing.medium,
    height: theme.spacing.medium,
}));
