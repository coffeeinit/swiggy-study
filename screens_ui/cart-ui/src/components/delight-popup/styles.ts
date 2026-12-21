import styled, { keyframes } from "styled-components";
import { AriaHidden } from "@swiggy-private/core-ui";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import { IColors, ITheme } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import { getCloudinaryRawUrl } from "@swiggy-private/js-utils";

import { TITLE_EMPHASIS_SUBTITLE_MAX_WIDTH_PX } from "./constants";

interface GetTopPaddingOptions {
    isPHCallout?: boolean;
    isDealRush?: boolean;
    isGenericDelightPopup?: boolean;
    isTitleEmphasisDelightPopup?: boolean;
    isJioHotstarFlow?: boolean;
}

const getTopPadding = (theme: ITheme, options: GetTopPaddingOptions = {}) => {
    const { isPHCallout, isDealRush, isGenericDelightPopup, isTitleEmphasisDelightPopup, isJioHotstarFlow } = options;

    if (isPHCallout || isJioHotstarFlow) {
        return theme?.spacing?.large;
    }
    if (isDealRush) {
        return "36px";
    }
    if (isTitleEmphasisDelightPopup) {
        return theme?.spacing?.large;
    }
    if (isGenericDelightPopup) {
        return "24px";
    }
    return "40px";
};

interface GetMarginTopOptions {
    isDealRush?: boolean;
    isGenericDelightPopup?: boolean;
    isTitleEmphasisDelightPopup?: boolean;
    isJioHotstarFlow?: boolean;
}

const getMarginTop = (theme: ITheme, options: GetMarginTopOptions = {}) => {
    const { isDealRush, isGenericDelightPopup, isTitleEmphasisDelightPopup, isJioHotstarFlow } = options;

    if (isJioHotstarFlow) {
        return theme.spacing.x5;
    }
    if (isDealRush || isGenericDelightPopup || isTitleEmphasisDelightPopup) {
        return theme?.spacing?.xxSmall;
    }
    return theme?.spacing?.large;
};

const roundtime = keyframes`
    to {
        transform: scaleX(0);
    }
`;

const DEAL_RUSH_BACKGROUND_IMAGE = "portal/static-assets/icons/dealRush/deal_rush_bg.png";

export const Container = styled.div<{ isDealRush?: boolean; isToingCart?: boolean; isBadgeOverhang?: boolean }>(
    ({ theme, isDealRush, isToingCart, isBadgeOverhang }) => ({
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        borderRadius: theme?.cornerRadius?.large,
        background:
            isDealRush && !isToingCart
                ? `url(${getCloudinaryRawUrl(DEAL_RUSH_BACKGROUND_IMAGE)}) center center / cover no-repeat, ${theme?.colors?.[theme.colorMode]?.background_Primary}`
                : theme?.colors?.[theme.colorMode]?.background_Primary,
        minWidth: "260px",
        position: "relative",
        transform: "translate3d(0, 0, 0)",
        overflow: isBadgeOverhang ? "visible" : "hidden",
    }),
);

export const ContentContainer = styled(AriaHidden)<{
    isPHCallout?: boolean;
    isDealRush?: boolean;
    isGenericDelightPopup?: boolean;
    isTitleEmphasisDelightPopup?: boolean;
    isJioHotstarFlow?: boolean;
    badgeOverhangHeight?: number;
}>(
    ({
        theme,
        isPHCallout,
        isDealRush,
        isGenericDelightPopup,
        isJioHotstarFlow,
        isTitleEmphasisDelightPopup,
        badgeOverhangHeight,
    }) => ({
        padding: `${
            badgeOverhangHeight
                ? `${Math.round(badgeOverhangHeight / 2) + 12}px`
                : getTopPadding(theme, {
                      isPHCallout,
                      isDealRush,
                      isGenericDelightPopup,
                      isTitleEmphasisDelightPopup,
                      isJioHotstarFlow,
                  })
        } ${theme?.spacing?.medium} ${theme?.spacing?.medium} ${theme?.spacing?.medium}`,
        textAlign: "center",
    }),
);

export const ImageContainer = styled.div<{ isBadgeOverhang?: boolean }>(({ isBadgeOverhang }) => ({
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    ...(isBadgeOverhang && {
        position: "absolute",
        top: 0,
        left: 0,
        transform: "translateY(-45%)",
    }),
}));
export const SavingsText = styled(Text)<{
    isDealRush?: boolean;
    isGenericDelightPopup?: boolean;
    isTitleEmphasisDelightPopup?: boolean;
    isJioHotstarFlow?: boolean;
}>(({ theme, isDealRush, isGenericDelightPopup, isTitleEmphasisDelightPopup, isJioHotstarFlow }) => ({
    marginTop: getMarginTop(theme, {
        isDealRush,
        isGenericDelightPopup,
        isTitleEmphasisDelightPopup,
        isJioHotstarFlow,
    }),
    color: isDealRush || isGenericDelightPopup ? theme?.colors?.[theme.colorMode]?.text_Highest_Emphasis : undefined,
    ...(isTitleEmphasisDelightPopup && {
        maxWidth: `${TITLE_EMPHASIS_SUBTITLE_MAX_WIDTH_PX}px`,
        marginLeft: "auto",
        marginRight: "auto",
    }),
}));

export const SubText = styled(Text)<{ isPHCallout?: boolean; isDealRush?: boolean; ctaColor?: keyof IColors }>(
    ({ theme, isPHCallout, isDealRush, ctaColor }) => ({
        marginTop: isPHCallout || isDealRush ? theme?.spacing?.xxSmall : undefined,
        color: isDealRush && ctaColor ? theme?.colors?.[theme.colorMode]?.[ctaColor] : undefined,
    }),
);

export const StyledGenericIcon = styled(GenericIcon)(({ theme }) => ({
    position: "fixed",
    top: theme?.spacing?.small,
    right: theme?.spacing?.small,
}));

export const UnderUtilisationCallout = styled(Text)<{ isJioHotstarFlow?: boolean }>(({ theme, isJioHotstarFlow }) => ({
    marginTop: !isJioHotstarFlow ? theme?.spacing?.large : "10px",
}));

export const CTAContainer = styled.div<{ isSmallMargin?: boolean; isJioHotstarFlow?: boolean }>(
    ({ theme, isSmallMargin, isJioHotstarFlow }) => ({
        margin: `${theme?.spacing?.[isSmallMargin ? "small" : "xLarge"]} ${theme?.spacing?.medium}`,
        ...(isJioHotstarFlow && {
            marginTop: 0,
            marginBottom: theme?.spacing?.x5,
        }),
    }),
);

export const CTAText = styled(Text)<{ ctaColor?: keyof IColors }>(({ theme, ctaColor }) => ({
    textAlign: "center",
    marginBottom: theme?.spacing?.medium,
    color: ctaColor ? theme?.colors?.[theme.colorMode]?.[ctaColor] : undefined,
}));

// Container overflow is visible when the badge overhangs. A 6px-tall box can't reproduce the card's corner curve,
// so the bar is clipped by a card-sized overlay carrying the card radius; the spacer keeps the bar's layout height.
export const TimerSpacer = styled.div({ height: "6px" });

export const TimerClip = styled.div(({ theme }) => ({
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
    overflow: "hidden",
    pointerEvents: "none",
    borderRadius: theme?.cornerRadius?.large,
}));

export const TimeContainer = styled.div<{ ctaColor?: keyof IColors }>`
    height: 6px;
    transform-origin: right center;
    background: ${({ theme, ctaColor }) => theme?.colors?.[theme.colorMode]?.[ctaColor || "primary"]};
    border-radius: ${({ theme }) => theme.cornerRadius.small};
    animation: ${roundtime} 5s linear forwards;
`;

export const Title = styled(Text)<{ isJioHotstarFlow?: boolean }>(({ theme, isJioHotstarFlow }) => ({
    marginTop: !isJioHotstarFlow ? theme?.spacing?.xSmall : 0,
}));
