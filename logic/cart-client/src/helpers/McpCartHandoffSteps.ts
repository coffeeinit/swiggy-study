import { ReviewedCartApiResponse } from "@swiggy-private/cart-types";
import {
    FEATURE_NR_CALL_STATUS,
    getBridgeSdk,
    getCartRestoreAttributionParams,
    Response,
    saveCartRestoreAttribution,
} from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

import { getMcpCart } from "@cart-client/apis/mcpCart";
import { FOOD_CART_TENANT, MCP_CART_LOGIN_SOURCE } from "@cart-client/components/mcp-cart-handoff/constants";
import { goToLogin } from "@cart-client/helpers/Login";
import {
    buildLocalCartFromMcpCart,
    getMcpCartWebCartUrl,
    getMcpCartWebLoginUrl,
    hasCartItems,
    hasMcpCartItems,
    isMcpCartHandoffOnWeb,
} from "@cart-client/helpers/McpCartHandoff";
import {
    getLatencyMs,
    getNRErrorAttributes,
    markMcpCartLoginAttempt,
    recordMcpCartHandoffNREvent,
    toNRBoolean,
} from "@cart-client/helpers/McpCartHandoffNREvents";
import {
    CopyChatCartArgs,
    FetchChatCartResult,
    LoginForChatCartArgs,
    MCP_CART_HANDOFF_NR_STATE,
    MCP_CART_HANDOFF_SCREEN,
    MCP_CART_OPEN_MODE,
    OpenSwiggyCartArgs,
} from "@cart-client/interfaces/McpCartHandoff";

// The cart-from-chat page's steps. Each records which step it reached on the handoff NR table.
// API and native bridge details (status, message, timing) are already logged globally, joined by sid.

export function beginChatCartHandoff(search: string): void {
    saveCartRestoreAttribution(search);
    const attribution = getCartRestoreAttributionParams();
    recordMcpCartHandoffNREvent({
        state: MCP_CART_HANDOFF_NR_STATE.FLOW_ENTRY,
        attributes: {
            attributionSaved: toNRBoolean(!isEmpty(attribution)),
            tenantId: attribution.tenant_id ?? "--",
        },
    });
}

export async function fetchChatCart(apiHost: string): Promise<FetchChatCartResult> {
    let response: Response<ReviewedCartApiResponse> | undefined;
    try {
        response = await getMcpCart(apiHost);
    } catch (e) {
        response = undefined;
    }

    if (response?.statusCode !== 0) {
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.FETCH_MCP_CART,
            status: FEATURE_NR_CALL_STATUS.FAILURE,
        });
        return { failureScreen: MCP_CART_HANDOFF_SCREEN.ERROR };
    }

    const mcpCart = response.data;
    const hasItems = hasMcpCartItems(mcpCart);
    recordMcpCartHandoffNREvent({
        state: MCP_CART_HANDOFF_NR_STATE.FETCH_MCP_CART,
        attributes: { hasItems: toNRBoolean(hasItems) },
    });
    if (!mcpCart || !hasItems) {
        return { failureScreen: MCP_CART_HANDOFF_SCREEN.NOT_FOUND };
    }

    try {
        return { localCart: buildLocalCartFromMcpCart(mcpCart) };
    } catch (error) {
        // A conversion error is ours, not an API or bridge failure, so it carries its details.
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.BUILD_LOCAL_CART,
            status: FEATURE_NR_CALL_STATUS.FAILURE,
            attributes: getNRErrorAttributes(error),
        });
        return { failureScreen: MCP_CART_HANDOFF_SCREEN.ERROR };
    }
}

/** Whether the user's Swiggy cart has items, or undefined when it cannot be read. */
export async function readSwiggyCartHasItems(): Promise<boolean | undefined> {
    try {
        const hasItems = hasCartItems(await getBridgeSdk().getLocalCart({ tenant: FOOD_CART_TENANT }));
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.READ_LOCAL_CART,
            attributes: { hasExistingCart: toNRBoolean(hasItems) },
        });
        return hasItems;
    } catch (e) {
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.READ_LOCAL_CART,
            status: FEATURE_NR_CALL_STATUS.FAILURE,
        });
        return undefined;
    }
}

/** Writes the chat cart into the user's Swiggy cart; false when the write fails. */
export async function copyChatCart({ localCart, hadExistingCart }: CopyChatCartArgs): Promise<boolean> {
    const cartAttributes = {
        hadExistingCart: toNRBoolean(hadExistingCart),
        itemCount: String(localCart.cartItems?.length ?? 0),
    };
    try {
        await Promise.resolve(
            getBridgeSdk().updateLocalCart({
                tenant: FOOD_CART_TENANT,
                data: { ...localCart, shouldRefreshMenu: true },
            }),
        );
    } catch (e) {
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.COPY_CART,
            status: FEATURE_NR_CALL_STATUS.FAILURE,
            attributes: cartAttributes,
        });
        return false;
    }
    recordMcpCartHandoffNREvent({
        state: MCP_CART_HANDOFF_NR_STATE.COPY_CART,
        attributes: cartAttributes,
        sendNow: true,
    });
    return true;
}

/**
 * Opens the user's normal cart. In a browser the normal cart page replaces this one, so a reload
 * never runs the hand-off again. In the app the checkout cart route opens in this webview; not the
 * app's CART screen, which the apps treat as "close this page and go back to the cart below", and a
 * page opened from a link has no cart below it.
 */
export function openSwiggyCart({ openCartInPage, pageOpenedAt }: OpenSwiggyCartArgs): void {
    const totalDurationMs = getLatencyMs(pageOpenedAt);
    if (isMcpCartHandoffOnWeb()) {
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.OPEN_CART,
            attributes: { mode: MCP_CART_OPEN_MODE.WEB, totalDurationMs },
            sendNow: true,
        });
        window.location.replace(getMcpCartWebCartUrl());
        return;
    }

    recordMcpCartHandoffNREvent({
        state: MCP_CART_HANDOFF_NR_STATE.OPEN_CART,
        attributes: { mode: MCP_CART_OPEN_MODE.WEB_FALLBACK, totalDurationMs },
        sendNow: true,
    });
    openCartInPage();
}

/** In the app login returns here and calls `onLoggedIn`; a browser goes to the website's login, which comes back here. */
export function loginForChatCart({ onLoggedIn, setUser }: LoginForChatCartArgs): void {
    recordMcpCartHandoffNREvent({
        state: MCP_CART_HANDOFF_NR_STATE.LOGIN,
        status: FEATURE_NR_CALL_STATUS.LOADING,
        sendNow: true,
    });
    markMcpCartLoginAttempt();
    // Not through the bridge: a logged-out browser has no saved headers, so the app's bridge is picked there.
    if (isMcpCartHandoffOnWeb()) {
        window.location.assign(getMcpCartWebLoginUrl());
        return;
    }
    goToLogin(MCP_CART_LOGIN_SOURCE, onLoggedIn, setUser)
        .then((loggedIn) => {
            if (!loggedIn) {
                recordMcpCartHandoffNREvent({
                    state: MCP_CART_HANDOFF_NR_STATE.LOGIN,
                    status: FEATURE_NR_CALL_STATUS.REJECTED,
                });
            }
        })
        .catch((error: unknown) =>
            recordMcpCartHandoffNREvent({
                state: MCP_CART_HANDOFF_NR_STATE.LOGIN,
                status: FEATURE_NR_CALL_STATUS.FAILURE,
                attributes: getNRErrorAttributes(error),
            }),
        );
}
