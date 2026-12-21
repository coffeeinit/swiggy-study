import React, { memo, ReactElement } from "react";
import { useTheme } from "styled-components";

export interface CloseIconProps {
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
    size?: number;
    dataTestId?: string;
    /** Override stroke color; defaults to DLS `text_High_Emphasis` for the active color mode. */
    stroke?: string;
    opacity?: string;
}
const CLOSE = "click here to close";

function CloseIcon(props: CloseIconProps): ReactElement {
    const theme = useTheme();
    const { size = 12, className, onClick = (): null => null, dataTestId, opacity, stroke: strokeProp } = props;
    const stroke = strokeProp ?? theme.colors[theme.colorMode].text_High_Emphasis;
    // Token colors include alpha; legacy hex overrides keep the previous 0.6 stroke opacity.
    const strokeOpacity = opacity ?? (strokeProp !== undefined ? "0.6" : "1");

    return (
        <button className={className} onClick={onClick} aria-label={CLOSE} data-testid={dataTestId}>
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M1.75729 1.75736L5.99993 6M10.2426 10.2426L5.99993 6M5.99993 6L10.2426 1.75736M5.99993 6L1.75729 10.2426"
                    stroke={stroke}
                    strokeOpacity={strokeOpacity}
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </button>
    );
}

export default memo(CloseIcon);
