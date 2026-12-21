import React, { ComponentType, ReactElement, SVGProps } from "react";
import { useTheme } from "styled-components";
import warningFilled20 from "@swiggy-private/dls-web-icons/dist/web/generic/warningFilled/20";

// The icon reads fillColor at runtime, but its published type declares only SVGProps.
type WarningIcon = ComponentType<SVGProps<SVGSVGElement> & { fillColor?: string }>;

// DLS ErrorWidget passes fillColor "negative" (red) to every icon; override it with the theme's amber warning token.
export default function WarningFilledIcon(props: SVGProps<SVGSVGElement>): ReactElement {
    const theme = useTheme();
    const fill = theme.colors[theme.colorMode].warning;
    const Icon = warningFilled20 as WarningIcon;

    return <Icon {...props} fillColor={fill} />;
}
