import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import React, { memo, ReactElement } from "react";
import { useTheme } from "styled-components";
import { FilledLineStemRoot } from "./Line.styles";
import { getTimelineIconColor } from "./timelineHelpers";

export interface LineProps {
    filled?: boolean;
    color?: keyof IColors;
    height?: number;
    width?: number;
}

const LINE_VIEWBOX_WIDTH = 4;
const LINE_VIEWBOX_HEIGHT = 24;

function LineIcon({ filled = false, color: colorToken, height = 15, width = 4 }: LineProps): ReactElement {
    const theme = useTheme();
    const color = getTimelineIconColor(theme, colorToken);

    const stemStrokeWidth = filled ? 4 : 5;
    // The 4×24 view box is wider, relative to its height, than a thin tall stem. `meet` then
    // scales to the width and leaves a gap above and below the stroke, so the dots no longer join.
    const stemFillsRequestedHeight = width / LINE_VIEWBOX_WIDTH >= height / LINE_VIEWBOX_HEIGHT;

    const stem = stemFillsRequestedHeight ? (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${LINE_VIEWBOX_WIDTH} ${LINE_VIEWBOX_HEIGHT}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M2 0V27" stroke={color} strokeWidth={stemStrokeWidth} />
        </svg>
    ) : (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect width={width} height={height} fill={color} />
        </svg>
    );

    if (filled) {
        return <FilledLineStemRoot>{stem}</FilledLineStemRoot>;
    }

    return stem;
}

export default memo(LineIcon);
