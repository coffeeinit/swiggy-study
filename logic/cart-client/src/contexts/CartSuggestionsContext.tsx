import React from "react";
import { CartSuggestionsContextValue } from "@cart-client/interfaces/CartSuggestions";
import { INITIAL_CART_SUGGESTIONS_STATE } from "@cart-client/constants/CartSuggestions";

const EMPTY_SUGGESTIONS_REQUEST_ID_REF = { current: "" };

export const CartSuggestionsContext = React.createContext<CartSuggestionsContextValue>({
    cartSuggestionsState: INITIAL_CART_SUGGESTIONS_STATE,
    requestCartSuggestions: () => undefined,
    suggestionsRequestIdRef: EMPTY_SUGGESTIONS_REQUEST_ID_REF,
});
