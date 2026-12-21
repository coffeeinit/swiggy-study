import React, { ReactElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { randomStringIdGenerator, useMountedRef } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { fetchCartSuggestions } from "@cart-client/apis/publicCart";
import { CartContext } from "@cart-client/contexts/CartContext";
import { CartSuggestionsContext } from "@cart-client/contexts/CartSuggestionsContext";
import { INITIAL_CART_SUGGESTIONS_STATE } from "@cart-client/constants/CartSuggestions";
import { DOWNSTREAM_HOSTS } from "@cart-client/constants/Hosts";
import { getCartSuggestionsCartItems, getCartSuggestionsRequestBody } from "@cart-client/helpers/CartSuggestions";
import { isMROCrossSellEligibleSurface } from "@cart-client/helpers/MROFoodCart";
import { CartSuggestionsState, CartSuggestionsUpdateCartParams } from "@cart-client/interfaces/CartSuggestions";

export function CartSuggestionsContextProvider(props: { children: React.ReactNode }): ReactElement {
    const apiHost = DOWNSTREAM_HOSTS.CHECKOUT_READ_HOST;
    const { localCart } = useContext(CartContext).cartState;
    const isMountedRef = useMountedRef();

    const latestRequestIdRef = useRef("");
    const explicitRequestRef = useRef<Promise<boolean> | null>(null);
    // Bumped on every cart change so a deferred retry from an earlier cart cannot fire after the
    // cart has moved on (and publish its card for the wrong cart).
    const cartGenerationRef = useRef(0);

    const [cartSuggestionsState, setCartSuggestionsState] =
        useState<CartSuggestionsState>(INITIAL_CART_SUGGESTIONS_STATE);

    const resetSuggestionState = useCallback(() => {
        latestRequestIdRef.current = "";
        explicitRequestRef.current = null;
        setCartSuggestionsState({ isLoading: false });
    }, []);

    const runFetch = useCallback(
        (cartItems: ReturnType<typeof getCartSuggestionsCartItems>, requestId: string): Promise<boolean> =>
            fetchCartSuggestions(apiHost, getCartSuggestionsRequestBody(cartItems, requestId))
                .then((response) => {
                    const succeeded = response?.statusCode === 0;
                    if (isMountedRef.current && latestRequestIdRef.current === requestId) {
                        setCartSuggestionsState({
                            isLoading: false,
                            suggestion: succeeded ? response.data?.cards?.[0] : undefined,
                        });
                    }
                    return succeeded;
                })
                .catch(() => {
                    // Rejections are already logged as PAYMENT_WEB_EXTERNAL_API_ERROR by the
                    // downstream API layer; here we only recover the UI state.
                    if (isMountedRef.current && latestRequestIdRef.current === requestId) {
                        setCartSuggestionsState({ isLoading: false });
                    }
                    return false;
                }),
        [apiHost, isMountedRef],
    );

    const requestCartSuggestions = useCallback(
        (params: CartSuggestionsUpdateCartParams, isExplicitUpdate = false): string | undefined => {
            // No suggestions request at all on ineligible surfaces (web, partner webviews);
            // no reset either — the card can never exist there, so nothing needs clearing.
            if (!isMROCrossSellEligibleSurface()) {
                latestRequestIdRef.current = "";
                return undefined;
            }
            const cartItems = getCartSuggestionsCartItems(params);
            if (isEmpty(cartItems) || cartItems.length > 1) {
                resetSuggestionState();
                return undefined;
            }

            if (!isExplicitUpdate) {
                const explicitRequest = explicitRequestRef.current;
                const requestGeneration = cartGenerationRef.current;
                explicitRequestRef.current = null;
                if (explicitRequest) {
                    void explicitRequest.then((succeeded) => {
                        // Retry only if the cart has not changed since this request was deferred.
                        if (!succeeded && cartGenerationRef.current === requestGeneration) {
                            requestCartSuggestions(params, true);
                        }
                    });
                    return undefined;
                }
            }

            const requestId = randomStringIdGenerator(15);
            latestRequestIdRef.current = requestId;
            setCartSuggestionsState((prev) => ({ isLoading: true, suggestion: prev.suggestion }));
            const request = runFetch(cartItems, requestId);

            if (isExplicitUpdate) {
                explicitRequestRef.current = request;
            }
            return requestId;
        },
        [resetSuggestionState, runFetch],
    );

    useEffect(() => {
        cartGenerationRef.current += 1;
        if (!isEmpty(localCart)) {
            requestCartSuggestions(localCart);
        } else {
            // A clear (e.g. cart removal) must drop any in-flight request and any card left over
            // from the previous cart, otherwise a late response repopulates a stale card.
            resetSuggestionState();
        }
    }, [localCart, requestCartSuggestions, resetSuggestionState]);

    const cartSuggestionsContextValue = useMemo(
        () => ({ cartSuggestionsState, requestCartSuggestions, suggestionsRequestIdRef: latestRequestIdRef }),
        [cartSuggestionsState, requestCartSuggestions],
    );

    return (
        <CartSuggestionsContext.Provider value={cartSuggestionsContextValue}>
            {props.children}
        </CartSuggestionsContext.Provider>
    );
}
