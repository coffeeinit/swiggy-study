import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { IColors, ITheme } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import { getCloudinaryUrl } from "@swiggy-private/core-ui";

import { shimmerCss } from "./shimmer";
import { format } from "@swiggy-private/js-utils";

const CONFETTI_BG_IMAGE = getCloudinaryUrl("swiggy_one/confetti", { width: 1312, height: 416 });

// DLS-GAP: legacy tinted stops #fff7e1/#e3fff5 have no tokens (dark spec pending); #ffffff surface stop ≈ background_Primary (theme-aware)
const DELIVERY_TAG_LOW_GRADIENT = "linear-gradient(254.59deg, #fff7e1 0%, {0} 40.77%)";
const DELIVERY_TAG_HIGH_GRADIENT = "linear-gradient(253.45deg, #e3fff5 2%, {0} 35.44%)";
// DLS-GAP: legacy peach gradient start #f9ab92bf has no token
const DEFAULT_GRADIENT = "linear-gradient(300deg, #f9ab92bf -10%, {0} 30%)";

interface BackgroundProps {
    theme: ITheme;
    withConfetti: boolean;
    backgroundImage?: string;
    backgroundColor?: keyof IColors;
    deliveryTagLow: boolean;
    deliveryTagHigh: boolean;
}

// Precedence: a flat BE-supplied color token supersedes every other background treatment;
// then the delivery-tag tinted gradients; then BE image / confetti layered over the default
// gradient; then the default gradient alone.
const getBackground = ({
    theme,
    withConfetti,
    backgroundImage,
    backgroundColor,
    deliveryTagLow,
    deliveryTagHigh,
}: BackgroundProps): string => {
    const surfaceColor = theme.colors[theme.colorMode].background_Primary;
    if (backgroundColor) {
        return theme.colors[theme.colorMode][backgroundColor] ?? "";
    }
    if (deliveryTagLow) {
        return format(DELIVERY_TAG_LOW_GRADIENT, surfaceColor);
    }
    if (deliveryTagHigh) {
        return format(DELIVERY_TAG_HIGH_GRADIENT, surfaceColor);
    }
    const gradient = format(DEFAULT_GRADIENT, surfaceColor);
    const layerImage = backgroundImage ? `url(${backgroundImage}) center / cover no-repeat` : undefined;
    const overlayImage = withConfetti ? `url(${CONFETTI_BG_IMAGE}) center no-repeat` : undefined;
    const image = overlayImage ?? layerImage;
    if (image) {
        return `${image}, ${gradient}`;
    }
    return gradient;
};

// DLS-GAP: legacy Swiggy One logo watermark box offsets/sizes have no tokens (arbitrary art dimensions)
const LOGO_SMALL = { bottom: "2px", right: "-16px", height: "80px", width: "100px" };
const LOGO_BIG = { bottom: "-30px", right: "-12px", height: "108px", width: "96px" };
// DLS-GAP: legacy header icon box (One logo aspect ratio) — no token
const HEADER_ICON = { width: "44px", height: "15px", marginRight: "6px", marginTop: "1px" };
// DLS-GAP: leaves room for the One badge icon on active-user/one-tap widgets — no token
const TOP_CONTAINER_TRIM = "65px";

export const MainContainer = styled.div<{
    withConfetti: boolean;
    withSubscriptionPlan: boolean;
    withBadgeOnTop: boolean;
    withDeliveryTagInfo: boolean;
    deliveryTagLow: boolean;
    deliveryTagHigh: boolean;
    withChipText: boolean;
    backgroundImage?: string;
    /** When set, uses a flat theme color instead of the default peach gradient */
    backgroundColorToken?: keyof IColors;
}>`
    // single background decision — see getBackground precedence notes
    background: ${({ withConfetti, backgroundImage, backgroundColorToken, deliveryTagLow, deliveryTagHigh, theme }) =>
        getBackground({
            theme,
            withConfetti,
            backgroundImage,
            backgroundColor: backgroundColorToken,
            deliveryTagLow,
            deliveryTagHigh,
        })};
    margin: -${({ theme }) => theme.spacing.medium} ${({ theme }) => theme.spacing.medium} 0;
    padding: ${({ theme }) => `${theme.spacing.x9} ${theme.spacing.medium}`};
    position: relative;
    overflow: hidden;
    border-radius: ${({ theme }) => theme.cornerRadius.medium};
    box-shadow: 0 1px 16px rgba(0, 0, 0, 0.05);

    ${({ withSubscriptionPlan, theme }) =>
        withSubscriptionPlan &&
        `border-radius: ${theme.cornerRadius.medium} ${theme.cornerRadius.medium} 0 0; box-shadow: none;`}
    ${({ withBadgeOnTop, theme }) =>
        withBadgeOnTop && `padding-top: ${theme.spacing.xSmall}; padding-bottom: ${theme.spacing.medium};`}
    ${({ withDeliveryTagInfo }) => withDeliveryTagInfo && "position: relative;"}
    ${({ withChipText, theme }) => withChipText && `padding-top: ${theme.spacing.xxLarge};`}
`;

export const ChipContainer = styled(Text)`
    position: absolute;
    // text color comes from the color prop (text_inverse_Highest_Emphasis) — a styled color
    // here would override it and render dark text on the green pill in dark mode
    background-color: ${({ theme }) => theme.colors[theme.colorMode].positive};
    padding: ${({ theme }) => `${theme.spacing.xxSmall} ${theme.spacing.xSmall}`};
    border-radius: 0 0 ${({ theme }) => theme.cornerRadius.small} ${({ theme }) => theme.cornerRadius.small};
    top: 0;
    left: ${({ theme }) => theme.spacing.medium};
`;

export const HeaderContainer = styled.div<{ border: boolean; shimmer: boolean }>`
    margin-bottom: ${({ theme }) => theme.spacing.xxSmall};
    ${({ border, theme }) => border && `margin-bottom: 0; padding-bottom: ${theme.spacing.small}; width: 100%;`}
    ${({ shimmer }) =>
        // legacy shimmer height 19px = legacy body-med-b1 line-height (kept, matches HeaderText below)
        shimmer && shimmerCss({ duration: "1.8s", from: "0%", to: "105%", height: "19px" })}
    ${({ border, theme }) =>
        border && `border-bottom: 1px dashed ${theme.colors[theme.colorMode].background_Secondary};`}
`;

export const HeaderIcon = styled.div<{ withChipText: boolean }>`
    margin-right: ${HEADER_ICON.marginRight};
    margin-top: ${HEADER_ICON.marginTop};
    width: ${HEADER_ICON.width};
    height: ${HEADER_ICON.height};
    vertical-align: top;
    display: inline-block;

    // legacy applied this sizing to the <img> itself (Image forwards className to the img);
    // the wrapper holds the box and the img fills it — otherwise it renders at natural size and crops
    img {
        width: 100%;
        height: 100%;
    }

    ${({ withChipText }) => withChipText && "width: auto; img { width: auto; }"}
`;

export const HeaderText = styled(Text)`
    display: inline;
`;

export const TopContainer = styled.div<{ trimWidth: boolean }>`
    display: flex;
    ${({ trimWidth }) => trimWidth && `width: calc(100% - ${TOP_CONTAINER_TRIM});`}
`;

export const TopContainerIcon = styled.span`
    display: none;
`;

export const LogoContainer = styled.div<{ big: boolean }>`
    position: absolute;
    ${({ big }) =>
        // legacy logoSmall (default) / logoBig watermark offsets; big renders when a selected-plan CTA is shown
        big
            ? `bottom: ${LOGO_BIG.bottom}; right: ${LOGO_BIG.right}; height: ${LOGO_BIG.height}; width: ${LOGO_BIG.width};`
            : `bottom: ${LOGO_SMALL.bottom}; right: ${LOGO_SMALL.right}; height: ${LOGO_SMALL.height}; width: ${LOGO_SMALL.width};`}
`;
