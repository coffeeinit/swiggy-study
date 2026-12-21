import styled from "styled-components";

import { JIO_HOTSTAR_CART_FOOTER_BACKGROUND } from "@cart-client/constants/Color";

const DESKTOP_MIN_WIDTH = "1024px";

export const FooterContainer = styled.div<{
    showFooterOverHalfCard?: boolean;
    isPlatformIos?: boolean;
    isIrctcFlow?: boolean;
    isJioHotstarAndUserNotLoggedIn?: boolean;
}>(({ theme, showFooterOverHalfCard, isPlatformIos, isIrctcFlow, isJioHotstarAndUserNotLoggedIn }) => ({
    position: "fixed",
    background: theme.colors[theme.colorMode].background_Primary,
    left: 0,
    bottom: 0,
    width: "100%",
    boxShadow: `${theme.spacing.empty} calc(${theme.spacing.xxSmall} * -1) ${theme.spacing.xSmall} ${theme.spacing.empty} rgba(27, 30, 36, 0.04)`,
    borderRadius: theme.cornerRadius.none,
    transform: "translate3d(0, 0, 0)",
    paddingBottom: `calc(var(--sab, 0px) + ${theme.spacing.medium})`,
    zIndex: 2,
    "html.ios &": {
        "@supports (padding-bottom: env(safe-area-inset-bottom))": {
            /* As per cart v2 design, the padding-bottom should be 8px less than the safe-area-inset-bottom */
            paddingBottom: `calc(max(env(safe-area-inset-bottom) - ${theme?.spacing?.xSmall}, ${theme?.spacing?.medium}))`,
        },
    },
    [`@media (min-width: ${DESKTOP_MIN_WIDTH})`]: {
        position: "absolute",
    },
    "@keyframes zIndexDelay": {
        "0%, 99%": { zIndex: 2 },
        "100%": { zIndex: 999 },
    },
    // This is used to ensure that the footer is always on top of the half card when it is opened this is specifically for toing price comparison halfcard
    ...(showFooterOverHalfCard && {
        animation: "zIndexDelay 500ms step-end forwards",
        paddingBottom: theme.spacing.medium,
        borderRadius: theme.spacing.x9,
        left: "8px",
        right: "8px",
        width: "auto",
        margin: `0 ${theme.spacing.xSmall}`,
        marginBottom: isPlatformIos ? theme.spacing.medium : theme.spacing.xxLarge,
    }),

    ...(isIrctcFlow && {
        borderTopLeftRadius: theme.cornerRadius.xLarge,
        borderTopRightRadius: theme.cornerRadius.xLarge,
    }),

    ...(isJioHotstarAndUserNotLoggedIn && {
        background: JIO_HOTSTAR_CART_FOOTER_BACKGROUND,
        borderTop: `1px solid ${theme.colors[theme.colorMode].primary}`,
        borderTopRightRadius: theme.cornerRadius.small,
        borderTopLeftRadius: theme.cornerRadius.small,
    })
}));
