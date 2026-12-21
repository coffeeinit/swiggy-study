import { GlobalHeaderState, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";
import { BOOLEAN_AS_STRING } from "@swiggy-private/cart-types";
import { loadTheme } from "@swiggy-private/dls-web-theme/dist/components/LoadTheme";

import { EXPERIMENTS } from "@cart-client/constants/index";
import { getExperimentValue, getExperimentValueFromSharedCart } from "@cart-client/helpers/Cart";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { SharedCartData } from "@cart-client/interfaces/GroupCartOrder";

export const LEXUS_CART_X_THEME = "lexus";

export const CHECKOUT_THEME_OVERRIDE_EVENT = "checkout-theme-override";

function isCartV3XpEnabled(xpValue: unknown): boolean {
    return (xpValue as BOOLEAN_AS_STRING) === BOOLEAN_AS_STRING.TRUE;
}

function applyLexusThemeIfEnabled(xpValue: unknown): void {
    if (typeof window === "undefined" || !isCartV3XpEnabled(xpValue)) {
        return;
    }

    const currentTheme = (GlobalHeaderState.getHeader(SwgyHeaderKeysList.xTheme) || "").toLowerCase();
    const themeLink = document.getElementById("theme-link") as HTMLLinkElement | null;
    const isLexusStylesheetLoaded = Boolean(themeLink?.href?.includes("LexusTheme"));

    if (currentTheme !== LEXUS_CART_X_THEME) {
        GlobalHeaderState.updateHeaders({
            [SwgyHeaderKeysList.xTheme]: LEXUS_CART_X_THEME,
        });
        window.dispatchEvent(new CustomEvent(CHECKOUT_THEME_OVERRIDE_EVENT));
    }

    if (!isLexusStylesheetLoaded) {
        loadTheme(LEXUS_CART_X_THEME);
    }
}

export function applyLexusThemeFromCartV3(cartResponse: ReviewedCart | null): void {
    applyLexusThemeIfEnabled(getExperimentValue(cartResponse, EXPERIMENTS.CART_V3_XP));
}

export function applyLexusThemeFromSharedCart(sharedCartData?: SharedCartData | null): void {
    applyLexusThemeIfEnabled(getExperimentValueFromSharedCart(sharedCartData, EXPERIMENTS.CART_V3_XP));
}
