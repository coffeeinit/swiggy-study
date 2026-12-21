/* eslint-disable @typescript-eslint/naming-convention */
import { NativeLocalCart, ReviewedCartApiResponse } from "@swiggy-private/cart-types";
import { GlobalHeaderState, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";
import { isWebPlatform, safeJsonParse } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { prepareNativeCartParamsFromReviewedCartResponse } from "@cart-client/helpers/Cart";
import { isUserLoggedIn } from "@cart-client/helpers/User";

// Tags the copied cart's journey so its order is attributed to the assistant.
export const MCP_CART_INITIALIZATION_SOURCE = "MCP";

export function hasCartItems(cart?: Pick<NativeLocalCart, "cartItems"> | null): boolean {
    return !isEmpty(cart?.cartItems);
}

export function hasMcpCartItems(mcpCart?: ReviewedCartApiResponse | null): boolean {
    return !isEmpty(mcpCart?.cart_menu_items);
}

/**
 * Turns the assistant's cart into the local cart the app keeps on the phone. The assistant's
 * cart ids are left out, so the cart page creates or reuses the user's own cart on update.
 */
export function buildLocalCartFromMcpCart(mcpCart: ReviewedCartApiResponse): NativeLocalCart {
    const localCart = prepareNativeCartParamsFromReviewedCartResponse(mcpCart, {
        cart_journey_ctx: { cart_initialization_source: MCP_CART_INITIALIZATION_SOURCE },
    });

    return {
        ...localCart,
        cart_id: undefined,
        originalCartId: undefined,
    };
}

// The browser link's own params, dropped when the page hands over to the normal cart.
const HANDOFF_QUERY_PARAMS = ["state", "referrerId", "tenantId"];
const WEB_LOGIN_PATH = "/auth";

// A logged-out browser has no saved Swiggy headers, so the browser link's sourceApp also counts.
export const isMcpCartHandoffOnWeb = (): boolean =>
    isWebPlatform(GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "") ||
    isWebPlatform(new URLSearchParams(window.location.search).get("sourceApp") || "");

/** This page's URL without the hand-off's params: the browser's normal cart page. */
export const getMcpCartWebCartUrl = (): string => {
    const params = new URLSearchParams(window.location.search);
    HANDOFF_QUERY_PARAMS.forEach((key) => params.delete(key));
    const query = params.toString();
    return query ? `${window.location.pathname}?${query}` : window.location.pathname;
};

/** The website's login, which comes back to this page once the user logs in. */
export const getMcpCartWebLoginUrl = (): string =>
    `${WEB_LOGIN_PATH}?prevPath=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`;

// The saved Swiggy headers; main-app picks the browser's bridge only when their platform is mweb or dweb.
const AUTH_HEADERS_STORAGE_KEY = "auth_headers";
// Set before the one reload below, so a page that still has no platform afterwards does not reload again.
const WEB_PLATFORM_RELOAD_KEY = "FOOD_MCP_CART_WEB_PLATFORM_RELOAD";

/**
 * The website's login saves the user's headers without a platform, so this page would start with the
 * app's bridge, which a browser does not have. On a browser link (`sourceApp=mweb|dweb`) whose saved
 * headers have no platform, saves the link's platform; for a logged-in user, also reloads once so the
 * page starts with the browser's bridge. App links have no sourceApp, so the apps never get here.
 * Returns true when the page is reloading.
 */
export const reloadWithWebPlatformIfMissing = (): boolean => {
    const sourceApp = (new URLSearchParams(window.location.search).get("sourceApp") || "").toLowerCase();
    if (!isWebPlatform(sourceApp)) {
        return false;
    }
    try {
        const savedHeaders = safeJsonParse<Record<string, unknown> | null>(
            localStorage.getItem(AUTH_HEADERS_STORAGE_KEY) || "{}",
            {},
        );
        const headers = savedHeaders && typeof savedHeaders === "object" ? savedHeaders : {};
        if (!isEmpty(headers.platform)) {
            sessionStorage.removeItem(WEB_PLATFORM_RELOAD_KEY);
            return false;
        }
        localStorage.setItem(AUTH_HEADERS_STORAGE_KEY, JSON.stringify({ ...headers, platform: sourceApp }));
        if (!isUserLoggedIn() || sessionStorage.getItem(WEB_PLATFORM_RELOAD_KEY)) {
            return false;
        }
        sessionStorage.setItem(WEB_PLATFORM_RELOAD_KEY, "true");
        window.location.reload();
        return true;
    } catch (e) {
        return false;
    }
};
