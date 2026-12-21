import { useCallback, useContext, useRef } from "react";
import { AnalyticsContext } from "@swiggy-private/checkout-core";
import { captureError, useMountedRef } from "@swiggy-private/core-ui";
import { MRONativeLocalCart } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

import { CartContext } from "@cart-client/contexts/CartContext";
import { CartToastContext } from "@cart-client/contexts/CartToastContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { logMROCrossSellEventsIntoNR } from "@cart-client/helpers/MROFoodCart";
import { getSuggestionRestaurantDetails } from "@cart-client/helpers/CartSuggestions";
import { CartSuggestionCard } from "@cart-client/interfaces/CartSuggestions";
import { OOPS_SOMETHING_WENT_WRONG } from "@cart-client/constants/TextDict";
import { clickMROCrossSellItemAdd } from "@cart-client/analytics/events/MROCrossSellRestaurant";

import {
    CROSS_SELL_ADD_NR_EVENTS,
    MRO_CROSS_SELL_MISSING_SUGGESTION_DATA_ERROR,
} from "@cart-client/constants/NewRelicEvents";
import {
    buildMROAddSuggestionUpdateCartPayload,
    getCustomisationFromNative,
    isSuggestionCustomizable,
} from "@cart-client/components/cross-sell-restaurant-renderer/helpers";
import { UseCrossSellAddToMROCartReturnType } from "../useCrossSellAddToMROCart/types";

// Already MRO: update the cart in place. The update flow syncs native and re-checks suggestions,
// and with two child carts the widget hides itself.
export const useCrossSellAddToExistingMROCart = (
    suggestion?: CartSuggestionCard,
): UseCrossSellAddToMROCartReturnType => {
    const { cartState } = useContext(CartContext);
    const { updateCartInProgress, doUpdateCart } = useContext(UpdateCartContext);
    const { setCartToastData } = useContext(CartToastContext);
    const { clickEvent } = useContext(AnalyticsContext);
    const isMountedRef = useMountedRef();
    // A ref, not state, so a second tap before the re-render is still ignored.
    const isAddInProgressRef = useRef(false);

    const onAddClick = useCallback(async (): Promise<void> => {
        const localCart = cartState.localCart as MRONativeLocalCart | null;
        if (updateCartInProgress || isAddInProgressRef.current || !suggestion || !localCart || isEmpty(localCart.child_carts)) {
            return;
        }
        isAddInProgressRef.current = true;

        try {
            logMROCrossSellEventsIntoNR({
                type: CROSS_SELL_ADD_NR_EVENTS.ADD_CLICK,
                isMROCart: true,
                parentCartId: localCart.cartId,
                suggestedRestaurantId: getSuggestionRestaurantDetails(suggestion)?.restaurant_id ?? "",
            });

            let customisation;
            if (isSuggestionCustomizable(suggestion)) {
                customisation = await getCustomisationFromNative(suggestion);
                if (!customisation) {
                    // user dismissed the customize sheet — treat as no-op
                    isAddInProgressRef.current = false;
                    return;
                }
            }

            const updateCartPayload = buildMROAddSuggestionUpdateCartPayload(localCart, suggestion, customisation);
            if (!updateCartPayload) {
                logMROCrossSellEventsIntoNR({
                    type: CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                    isMROCart: true,
                    error: MRO_CROSS_SELL_MISSING_SUGGESTION_DATA_ERROR,
                    parentCartId: localCart.cartId,
                });
                isAddInProgressRef.current = false;
                return;
            }
            // doUpdateCart never throws: it returns null on API failure, undefined when skipped.
            const updateCartResponse = await doUpdateCart(updateCartPayload);
            clickMROCrossSellItemAdd(clickEvent, {
                cartType: "MRO",
                parentCartId: localCart.cartId,
                originalCartId: localCart.originalCartId,
                cartId: localCart.cartId,
                errorReason: updateCartResponse ? "" : "update_cart_failed",
                restaurantId: getSuggestionRestaurantDetails(suggestion)?.restaurant_id,
                itemId: suggestion.item.item_id,
            });
            logMROCrossSellEventsIntoNR({
                type: updateCartResponse
                    ? CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_SUCCESS
                    : CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                isMROCart: true,
                parentCartId: localCart.cartId,
            });
        } catch (error) {
            logMROCrossSellEventsIntoNR({
                type: CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                isMROCart: true,
                error: error instanceof Error ? error.message : String(error),
                parentCartId: localCart.cartId,
            });
            captureError(error);
            if (isMountedRef.current) {
                setCartToastData({
                    message: error instanceof Error && error.message ? error.message : OOPS_SOMETHING_WENT_WRONG,
                    show: true,
                });
            }
        }
        isAddInProgressRef.current = false;
    }, [cartState.localCart, clickEvent, doUpdateCart, isMountedRef, setCartToastData, suggestion, updateCartInProgress]);

    return { isAddInProgress: updateCartInProgress, onAddClick };
};
