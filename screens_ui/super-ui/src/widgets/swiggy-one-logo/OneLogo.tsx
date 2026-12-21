// deps
import React, { ReactElement, memo } from "react";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";

interface OneLogoProps {
    width?: number;
    height?: number;
    className?: string;
}

type OneLogoSvgProps = Pick<OneLogoProps, "width" | "height" | "className">;

/** White watermark — used when DLS theme colorMode is light. */
const OneLogoLegacy = (props: OneLogoSvgProps): ReactElement => {
    const { height = 104, width = 104, className = "" } = props;
    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            fill="none"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M36.8724 53.8083C36.8724 46.07 40.644 39.8086 47.4451 37.9167L34.5972 26.114L45.8634 9.78296C19.681 12.3949 4.52148 31.7895 4.52148 53.8083C4.52148 73.508 16.6272 91.2548 37.9065 96.6741L46.6786 69.6511C40.352 67.5151 36.8724 61.4001 36.8724 53.8083Z"
                fill="url(#paint0_linear_13046_46357)"
            />
            <path
                d="M51.9068 70.4926C61.7008 70.4926 67.115 63.3035 67.115 53.8321C67.115 45.2272 62.4795 38.4287 54.0237 37.4644C53.8413 37.44 53.6344 37.4522 53.4398 37.4278L54.2549 44.2019L47.4173 37.9161L34.5694 26.1133L45.8357 9.78231L49.4856 4.52173L50.094 9.52599C50.7023 9.50158 51.2984 9.44056 51.9189 9.44056C81.9947 9.44056 99.478 30.1411 99.478 53.8199C99.478 77.4986 81.9947 98.3822 51.9189 98.3822C30.1165 98.3822 14.9691 87.2752 8.32617 72.0793L40.2634 64.9269C42.8062 68.3566 46.7238 70.4926 51.9068 70.4926Z"
                fill="white"
            />
            <defs>
                <linearGradient
                    id="paint0_linear_13046_46357"
                    x1="32.3564"
                    y1="9.07248"
                    x2="25.0202"
                    y2="64.198"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="white" stopOpacity="0" />
                    <stop offset="1" stopColor="white" />
                </linearGradient>
            </defs>
        </svg>
    );
};

/** Charcoal watermark — used when DLS theme colorMode is dark. */
const OneLogoUpdated = (props: OneLogoSvgProps): ReactElement => {
    const { height = 104, width = 104, className = "" } = props;
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 48 48"
            fill="none"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M15.8342 26.0556C15.8342 22.2448 17.6803 19.1613 21.0091 18.2296L14.7207 12.4173L20.2349 4.375C7.41988 5.66129 0 15.2123 0 26.0556C0 35.7568 5.92518 44.4964 16.3404 47.1651L20.6339 33.8574C17.5374 32.8056 15.8342 29.7942 15.8342 26.0556Z"
                fill="url(#paint0_linear_3085_109288)"
            />
            <path
                d="M30.6494 26.061C30.6494 30.7253 27.9994 34.2656 23.2057 34.2656C20.6689 34.2656 18.7514 33.2137 17.5068 31.5247L1.875 35.047C5.12641 42.5303 12.5403 48 23.2116 48C37.9323 48 46.4896 37.7157 46.4896 26.055C46.4896 14.3942 37.9323 4.20009 23.2116 4.20009C23.0215 4.20009 22.8361 4.21187 22.6509 4.22362C22.5403 4.23065 22.4297 4.23767 22.3184 4.24216L22.0206 0L12.4101 12.4445L23.956 23.1112V17.9826C24.0034 17.9886 24.0523 17.9901 24.1004 17.9916C24.149 17.9931 24.1969 17.9946 24.2418 18.0006C28.3805 18.4755 30.6494 21.8234 30.6494 26.061Z"
                fill="#36393E"
            />
            <defs>
                <linearGradient
                    id="paint0_linear_3085_109288"
                    x1="13.6239"
                    y1="4.02512"
                    x2="9.98974"
                    y2="31.1662"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="#36393E" stopOpacity="0" />
                    <stop offset="1" stopColor="#36393E" />
                </linearGradient>
            </defs>
        </svg>
    );
};

/**
 * Renders the One watermark for the active DLS `colorMode` from the nearest ThemeProvider
 * (same pattern as Text, styled widgets, etc.).
 */
function OneLogo(props: OneLogoProps): ReactElement {
    const { colorMode } = useTheme();
    const svgProps: OneLogoSvgProps = {
        width: props.width,
        height: props.height,
        className: props.className,
    };

    if (colorMode === "dark") {
        return <OneLogoUpdated {...svgProps} />;
    }

    return <OneLogoLegacy {...svgProps} />;
}

export default memo(OneLogo);
