import { DesignLanguage, IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import type { ComponentType } from "react";
import { DefaultTheme } from "styled-components";
import type { CircleProps } from "./Circle";
import type { LineProps } from "./Line";

export type TimelineCircleIcon = ComponentType<CircleProps>;
export type TimelineLineIcon = ComponentType<LineProps>;

export const TIMELINE_DOT_BOX_PX = 12;
export const TIMELINE_DOT_RADIUS = 4.5;

export const TIMELINE_FILLED_DOT_EDGE_INSET_PX = (TIMELINE_DOT_BOX_PX - 2 * TIMELINE_DOT_RADIUS) / 2;

export const getTimelineIconColor = (theme: DefaultTheme, color?: keyof IColors): string => {
    const palette = theme.colors[theme.colorMode];
    const isToing = theme.designLanguage === DesignLanguage.TOING;
    const defaultColor = isToing ? palette.primary : palette.rain;

    if (color) {
        return palette[color] ?? defaultColor;
    }

    return defaultColor;
};

const HEX_COLOR_PATTERN = /^#?([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export const DEFAULT_TIMELINE_RIPPLE_COLOR = "#FFDAF5";

export const resolveTimelineRippleColor = (theme: DefaultTheme, rippleColor?: keyof IColors | string): string => {
    if (rippleColor === undefined) {
        return DEFAULT_TIMELINE_RIPPLE_COLOR;
    }

    if (typeof rippleColor === "string" && HEX_COLOR_PATTERN.test(rippleColor.trim())) {
        const trimmed = rippleColor.trim();
        return trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    }

    return theme.colors[theme.colorMode][rippleColor as keyof IColors] ?? DEFAULT_TIMELINE_RIPPLE_COLOR;
};
