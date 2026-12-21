import React, { memo, ReactElement, useCallback, useContext, useRef, useState } from "react";

import { NativeLocalCart } from "@swiggy-private/cart-types";
import { captureError, GenericAlert, GenericError, RouteProps, useEffectOnce } from "@swiggy-private/core-ui";
import {
    ApiContext,
    CheckoutActionTypes,
    CheckoutContext,
    CheckoutRoute,
    closeWebview,
    navigateToCart,
    useNavigate,
    UserContext,
} from "@swiggy-private/checkout-core";

import { Shimmer } from "@cart-client/components/shimmer";
import { isUserLoggedIn } from "@cart-client/helpers/User";
import { isMcpCartHandoffOnWeb, reloadWithWebPlatformIfMissing } from "@cart-client/helpers/McpCartHandoff";
import {
    consumeMcpCartLoginAttempt,
    recordMcpCartHandoffNREvent,
    toNRBoolean,
} from "@cart-client/helpers/McpCartHandoffNREvents";
import {
    beginChatCartHandoff,
    copyChatCart,
    fetchChatCart,
    loginForChatCart,
    openSwiggyCart,
    readSwiggyCartHasItems,
} from "@cart-client/helpers/McpCartHandoffSteps";
import {
    MCP_CART_HANDOFF_NR_STATE,
    MCP_CART_HANDOFF_SCREEN,
    McpCartHandoffState,
} from "@cart-client/interfaces/McpCartHandoff";
import {
    MCP_CART_ERROR,
    MCP_CART_LOGIN,
    MCP_CART_NOT_FOUND,
    MCP_CART_REPLACE,
    MCP_CART_WEB_EXIT_URL,
} from "@cart-client/components/mcp-cart-handoff/constants";

// The replace prompt can only be left through its buttons, which change the screen themselves.
const ignoreAlertClose = (): void => undefined;

/**
 * Opened from the link an AI assistant gives the user. Copies the assistant's cart into the
 * user's Swiggy cart, then opens the normal cart. The assistant's cart is left as it is.
 */
const McpCartHandoff = (_props: RouteProps<CheckoutRoute>): ReactElement => {
    const apiHost = useContext(ApiContext).host.unwrap();
    const { setUser } = useContext(UserContext);
    const { setCheckoutState } = useContext(CheckoutContext);
    const navigateTo = useNavigate();
    const [state, setState] = useState<McpCartHandoffState>({ screen: MCP_CART_HANDOFF_SCREEN.LOADING });
    const pageOpenedAtRef = useRef(Date.now());

    // Each step handles its own failures; this only catches the unexpected.
    const showUnexpectedError = useCallback((error: unknown) => {
        captureError(error);
        setState({ screen: MCP_CART_HANDOFF_SCREEN.ERROR });
    }, []);

    // Same as payment's return to the cart: the cart route in this webview, replacing this page.
    const openCartInPage = useCallback(() => {
        setCheckoutState({ type: CheckoutActionTypes.SHOW_CART, payload: null });
        navigateToCart(navigateTo, {}, true);
    }, [navigateTo, setCheckoutState]);

    const openCart = useCallback(() => {
        openSwiggyCart({ openCartInPage, pageOpenedAt: pageOpenedAtRef.current });
    }, [openCartInPage]);

    const copyToSwiggyCart = useCallback(
        async (localCart: NativeLocalCart, hadExistingCart: boolean) => {
            setState({ screen: MCP_CART_HANDOFF_SCREEN.LOADING });
            const copied = await copyChatCart({ localCart, hadExistingCart });
            if (!copied) {
                setState({ screen: MCP_CART_HANDOFF_SCREEN.ERROR });
                return;
            }
            openCart();
        },
        [openCart],
    );

    const replaceExistingCart = useCallback(() => {
        if (state.screen !== MCP_CART_HANDOFF_SCREEN.CONFIRM_REPLACE) {
            return;
        }
        recordMcpCartHandoffNREvent({ state: MCP_CART_HANDOFF_NR_STATE.REPLACE_ACCEPTED });
        copyToSwiggyCart(state.localCart, true).catch(showUnexpectedError);
    }, [copyToSwiggyCart, showUnexpectedError, state]);

    const keepExistingCart = useCallback(() => {
        recordMcpCartHandoffNREvent({ state: MCP_CART_HANDOFF_NR_STATE.REPLACE_DECLINED });
        openCart();
    }, [openCart]);

    const runHandoff = useCallback(async (): Promise<void> => {
        const afterLoginAttempt = consumeMcpCartLoginAttempt();
        if (!isUserLoggedIn()) {
            recordMcpCartHandoffNREvent({
                state: MCP_CART_HANDOFF_NR_STATE.LOGIN_SHOWN,
                attributes: { afterLoginAttempt: toNRBoolean(afterLoginAttempt) },
            });
            setState({ screen: MCP_CART_HANDOFF_SCREEN.LOGIN });
            return;
        }
        if (afterLoginAttempt) {
            recordMcpCartHandoffNREvent({ state: MCP_CART_HANDOFF_NR_STATE.LOGIN });
        }
        setState({ screen: MCP_CART_HANDOFF_SCREEN.LOADING });

        const chatCart = await fetchChatCart(apiHost);
        if ("failureScreen" in chatCart) {
            setState({ screen: chatCart.failureScreen });
            return;
        }
        // A cart that cannot be read is never replaced without asking.
        const hasExistingCart = await readSwiggyCartHasItems();
        if (hasExistingCart === undefined) {
            setState({ screen: MCP_CART_HANDOFF_SCREEN.ERROR });
            return;
        }
        if (hasExistingCart) {
            recordMcpCartHandoffNREvent({ state: MCP_CART_HANDOFF_NR_STATE.REPLACE_PROMPT_SHOWN });
            setState({ screen: MCP_CART_HANDOFF_SCREEN.CONFIRM_REPLACE, localCart: chatCart.localCart });
            return;
        }
        await copyToSwiggyCart(chatCart.localCart, false);
    }, [apiHost, copyToSwiggyCart]);

    const start = useCallback(() => {
        runHandoff().catch(showUnexpectedError);
    }, [runHandoff, showUnexpectedError]);

    const login = useCallback(() => {
        loginForChatCart({ onLoggedIn: start, setUser });
    }, [setUser, start]);

    const leaveWithoutCart = useCallback(() => {
        recordMcpCartHandoffNREvent({
            state: MCP_CART_HANDOFF_NR_STATE.EXIT_WITHOUT_CART,
            attributes: { screen: state.screen },
            sendNow: true,
        });
        // On the web, checkout-core's close handler goes back in history and ignores a redirect URL.
        if (isMcpCartHandoffOnWeb()) {
            window.location.assign(MCP_CART_WEB_EXIT_URL);
            return;
        }
        closeWebview();
    }, [state.screen]);

    const retry = useCallback(() => {
        recordMcpCartHandoffNREvent({ state: MCP_CART_HANDOFF_NR_STATE.RETRY, sendNow: true });
        window.location.reload();
    }, []);

    useEffectOnce(() => {
        // A browser logged in without a saved platform reloads first; the hand-off runs after that.
        if (reloadWithWebPlatformIfMissing()) {
            return;
        }
        beginChatCartHandoff(window.location.search);
        start();
    });

    switch (state.screen) {
        case MCP_CART_HANDOFF_SCREEN.LOGIN:
            return (
                <GenericError
                    title={MCP_CART_LOGIN.TITLE}
                    message={MCP_CART_LOGIN.MESSAGE}
                    primaryAction={{ text: MCP_CART_LOGIN.CTA, onClick: login }}
                    action={null}
                />
            );
        case MCP_CART_HANDOFF_SCREEN.CONFIRM_REPLACE:
            return (
                <>
                    <Shimmer />
                    <GenericAlert
                        title={MCP_CART_REPLACE.TITLE}
                        subTitle={MCP_CART_REPLACE.MESSAGE}
                        primaryAction={{ text: MCP_CART_REPLACE.REPLACE_CTA, onClick: replaceExistingCart }}
                        secondaryAction={{ text: MCP_CART_REPLACE.KEEP_CTA, onClick: keepExistingCart }}
                        onClose={ignoreAlertClose}
                        hideIcon
                        hideCloseIcon
                    />
                </>
            );
        case MCP_CART_HANDOFF_SCREEN.NOT_FOUND:
            return (
                <GenericError
                    title={MCP_CART_NOT_FOUND.TITLE}
                    message={MCP_CART_NOT_FOUND.MESSAGE}
                    action={{ text: MCP_CART_NOT_FOUND.CTA, onClick: leaveWithoutCart }}
                />
            );
        case MCP_CART_HANDOFF_SCREEN.ERROR:
            return (
                <GenericError
                    title={MCP_CART_ERROR.TITLE}
                    message={MCP_CART_ERROR.MESSAGE}
                    primaryAction={{ text: MCP_CART_ERROR.RETRY_CTA, onClick: retry }}
                    action={{ text: MCP_CART_ERROR.BACK_CTA, onClick: leaveWithoutCart }}
                />
            );
        default:
            return <Shimmer />;
    }
};

export default memo(McpCartHandoff);
