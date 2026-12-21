import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import React, { memo, ReactElement } from "react";
import { useTheme } from "styled-components";
import { AnimatedCircleRoot, RIPPLE_RING_INDICES, RippleRing } from "./Circle.styles";
import { getTimelineIconColor, resolveTimelineRippleColor } from "./timelineHelpers";

export interface CircleProps {
    filled?: boolean;
    color?: keyof IColors;
    showRipple?: boolean;
    rippleColor?: keyof IColors | string;
    height?: number;
    width?: number;
}

function CircleIcon({
    filled = false,
    color: colorToken,
    showRipple = false,
    rippleColor: rippleColorProp,
    height = 12,
    width = 12,
}: CircleProps): ReactElement {
    const theme = useTheme();
    const color = getTimelineIconColor(theme, colorToken);

    const circleSvg = (
        <svg width={width} height={height} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle
                cx="6"
                cy="6"
                r="4.5"
                fill={filled ? color : "white"}
                stroke={filled ? "none" : color}
                strokeWidth={filled ? 0 : 3}
            />
        </svg>
    );

    if (!showRipple) {
        return circleSvg;
    }

    const rippleColor = resolveTimelineRippleColor(theme, rippleColorProp);

    return (
        <AnimatedCircleRoot aria-hidden $height={height}>
            {RIPPLE_RING_INDICES.map((index) => (
                <RippleRing key={index} $color={rippleColor} $index={index} />
            ))}
            {circleSvg}
        </AnimatedCircleRoot>
    );
}

export default memo(CircleIcon);
