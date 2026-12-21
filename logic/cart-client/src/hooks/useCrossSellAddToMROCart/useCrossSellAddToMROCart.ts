import { useCallback, useContext, useRef, useState } from "react";
import {
    MARKETPLACE_BUSINESS_LINE,
    MARKETPLACE_CATEGORY,
    MARKETPLACE_ID,
    NativeLocalCart,
} from "@swiggy-private/cart-types";
import {
    AnalyticsContext,
    ApiContext,
    getBridgeSdk,
    GlobalHeaderState,
    SwgyHeaderKeysList,
    X_CART_TYPE,
} from "@swiggy-private/checkout-core";
import { captureError, useMountedRef } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { CartContext } from "@cart-client/contexts/CartContext";
import { CartToastContext } from "@cart-client/contexts/CartToastContext";
import { isMROFlow, getMROCartType, logMROCrossSellEventsIntoNR } from "@cart-client/helpers/MROFoodCart";
import { getSuggestionRestaurantDetails } from "@cart-client/helpers/CartSuggestions";
import { CartSuggestionCard } from "@cart-client/interfaces/CartSuggestions";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { OOPS_SOMETHING_WENT_WRONG } from "@cart-client/constants/TextDict";
import { updateCartPublic } from "@cart-client/apis/publicCart";
import { prepareInternalWebLocalCartPayloadFromServerAndLocalCart } from "@cart-client/helpers/MROFoodCartPayloadPrep";
import { clickMROCrossSellItemAdd } from "@cart-client/analytics/events/MROCrossSellRestaurant";

import { MRO_CROSS_SELL_CART_TYPE } from "@cart-client/components/cross-sell-restaurant-renderer/constants";
import {
    CROSS_SELL_ADD_NR_EVENTS,
    MRO_CROSS_SELL_MISSING_SUGGESTION_DATA_ERROR,
} from "@cart-client/constants/NewRelicEvents";
import {
    buildBauToMROUpdateCartPayload,
    getCustomisationFromNative,
    getMROCartRedirectUrl,
    isSuggestionCustomizable,
} from "@cart-client/components/cross-sell-restaurant-renderer/helpers";
import { UseCrossSellAddToMROCartReturnType } from "./types";

const getErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

// Same sessionStorage key mro_cart_prefetch_inline.html reads on the MRO page boot.
const CART_TYPE_SESSION_KEY = "mro_cross_sell_reload_x_cart_type_session_key";

// BAU only: converts the cart to MRO (suggestion as a second child cart), calls the update-cart
// API with the converted payload, then persists it to native and redirects to the MRO page.
// The x-cart-type header is flipped to mro in-memory for the call because updateCartPublic
// selects the MRO payload path from it, and restored on failure so the BAU cart keeps updating
// as BAU.
export const useCrossSellAddToMROCart = (suggestion?: CartSuggestionCard): UseCrossSellAddToMROCartReturnType => {
    const { cartState } = useContext(CartContext);
    const { setCartToastData } = useContext(CartToastContext);
    const { clickEvent } = useContext(AnalyticsContext);
    const apiContextValue = useContext(ApiContext);
    const apiHost = apiContextValue.host.unwrap();
    const isMountedRef = useMountedRef();
    // A ref, not state, so a second tap before the re-render is still ignored.
    const isAddInProgressRef = useRef(false);
    const [isAddInProgress, setIsAddInProgress] = useState(false);

    const onAddClick = useCallback(async (): Promise<void> => {
        const localCart = cartState.localCart as NativeLocalCart | null;
        if (isAddInProgressRef.current || !suggestion || !localCart || isEmpty(localCart.cartItems)) {
            return;
        }

        isAddInProgressRef.current = true;
        setIsAddInProgress(true);
        logMROCrossSellEventsIntoNR({
            type: CROSS_SELL_ADD_NR_EVENTS.ADD_CLICK,
            cartId: localCart.cart_id,
            restaurantId: localCart.restaurantId,
            suggestedRestaurantId: getSuggestionRestaurantDetails(suggestion)?.restaurant_id ?? "",
        });

        const clickAnalyticsParams = {
            cartType: MRO_CROSS_SELL_CART_TYPE.NON_MRO,
            parentCartId: localCart.cart_id,
            originalCartId: localCart.originalCartId ?? localCart.cart_id,
            cartId: localCart.cart_id,
            restaurantId: getSuggestionRestaurantDetails(suggestion)?.restaurant_id,
            itemId: suggestion.item.item_id,
        };

        try {
            let customisation;
            if (isSuggestionCustomizable(suggestion)) {
                customisation = await getCustomisationFromNative(suggestion);
                if (!customisation) {
                    // user dismissed the customize sheet — treat as no-op
                    isAddInProgressRef.current = false;
                    if (isMountedRef.current) {
                        setIsAddInProgress(false);
                    }
                    return;
                }
            }

            const mroPayload = buildBauToMROUpdateCartPayload(localCart, suggestion, customisation);
            if (!mroPayload) {
                logMROCrossSellEventsIntoNR({
                    type: CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                    error: MRO_CROSS_SELL_MISSING_SUGGESTION_DATA_ERROR,
                    parentCartId: localCart.cart_id,
                });
                isAddInProgressRef.current = false;
                if (isMountedRef.current) {
                    setIsAddInProgress(false);
                }
                return;
            }

            // updateCartPublic selects its MRO payload path from the x-cart-type header; flip it
            // in-memory for this call. Restored below on failure so a stay-on-BAU user's later
            // update-carts still run the BAU transform. Direct API call (not doUpdateCart) so the
            // BAU handleUpdateCartSuccess does not see the MRO response as an empty BAU cart and
            // clear the cart state (which auto-closes the webview).
            const previousCartType = GlobalHeaderState.getHeader(SwgyHeaderKeysList.xCartType) || "";
            GlobalHeaderState.setHeader(SwgyHeaderKeysList.xCartType, X_CART_TYPE.MRO);
            // The converted payload only makes sense as an MRO cart: the header must hold here.
            let updateCartFailed;
            let updateCartResponse: MROReviewedCart | undefined;
            try {
                updateCartResponse = await updateCartPublic<MROReviewedCart>(apiHost, mroPayload);
                // Response must confirm the MRO shape: statusCode 0, non-empty data, MRO flow held.
                updateCartFailed =
                    updateCartResponse?.statusCode !== 0 || !isMROFlow() || isEmpty(updateCartResponse?.data);
                logMROCrossSellEventsIntoNR({
                    type: updateCartFailed
                        ? CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR
                        : CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_SUCCESS,
                    parentCartId: localCart.cart_id,
                    statusCode: updateCartResponse?.statusCode,
                });
            } catch (apiError) {
                updateCartFailed = true;
                logMROCrossSellEventsIntoNR({
                    type: CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                    error: getErrorMessage(apiError),
                    parentCartId: localCart.cart_id,
                });
                captureError(apiError);
            }
            if (updateCartFailed) {
                if (isEmpty(previousCartType)) {
                    GlobalHeaderState.removeHeader(SwgyHeaderKeysList.xCartType);
                } else {
                    GlobalHeaderState.setHeader(SwgyHeaderKeysList.xCartType, previousCartType);
                }
                isAddInProgressRef.current = false;
                if (isMountedRef.current) {
                    setIsAddInProgress(false);
                    setCartToastData({
                        message: OOPS_SOMETHING_WENT_WRONG,
                        show: true,
                    });
                }
                return;
            }

            // Native write from the API response (not the request payload): the MRO page
            // bootstraps from native getLocalCart with the MRO cart type, so the converted cart
            // must be persisted as MRO before redirect. Same mapping as the MRO update flow.
            let bridgeErrorReason = "";
            let bridgeUpdateFailed = false;
            try {
                const nativeLocalCart = prepareInternalWebLocalCartPayloadFromServerAndLocalCart(
                    updateCartResponse,
                    mroPayload,
                );
                await getBridgeSdk().updateLocalCart({
                    tenant: {
                        marketplaceBusinessline: MARKETPLACE_BUSINESS_LINE.REGULAR,
                        marketplaceCategory: MARKETPLACE_CATEGORY.FOOD,
                        marketplaceId: MARKETPLACE_ID.SWIGGY,
                        cartType: getMROCartType(),
                    },
                    data: nativeLocalCart,
                });
                logMROCrossSellEventsIntoNR({ type: CROSS_SELL_ADD_NR_EVENTS.BRIDGE_UPDATE_SUCCESS });
            } catch (bridgeError) {
                bridgeUpdateFailed = true;
                bridgeErrorReason = getErrorMessage(bridgeError);
                logMROCrossSellEventsIntoNR({
                    type: CROSS_SELL_ADD_NR_EVENTS.BRIDGE_UPDATE_ERROR,
                    error: bridgeErrorReason,
                });
                captureError(bridgeError);
            }
            // The MRO page bootstraps from native getLocalCart, so without the native write the
            // redirected page would not contain the added item — stay here and let the user retry.
            if (bridgeUpdateFailed) {
                if (isEmpty(previousCartType)) {
                    GlobalHeaderState.removeHeader(SwgyHeaderKeysList.xCartType);
                } else {
                    GlobalHeaderState.setHeader(SwgyHeaderKeysList.xCartType, previousCartType);
                }
                isAddInProgressRef.current = false;
                if (isMountedRef.current) {
                    setIsAddInProgress(false);
                    setCartToastData({
                        message: OOPS_SOMETHING_WENT_WRONG,
                        show: true,
                    });
                }
                return;
            }

            logMROCrossSellEventsIntoNR({
                type: CROSS_SELL_ADD_NR_EVENTS.REDIRECT_TO_MRO_CART,
                parentCartId: localCart.cart_id,
            });
            clickMROCrossSellItemAdd(clickEvent, {
                ...clickAnalyticsParams,
                errorReason: bridgeErrorReason,
            });
            // The static MRO page rebuilds window.__headers__ from native on boot, which drops
            // x-cart-type set here. mro_cart_prefetch_inline.html restores it from this session
            // key (raw string — the inline script reads sessionStorage directly, not Storage).
            try {
                window.sessionStorage.setItem(CART_TYPE_SESSION_KEY, X_CART_TYPE.MRO);
            } catch {
                //
            }
            
            GlobalHeaderState.updateHeaders({
                [SwgyHeaderKeysList.xCartType]: X_CART_TYPE.MRO,
            });
            window.location.replace(getMROCartRedirectUrl());
        } catch (error) {
            logMROCrossSellEventsIntoNR({
                type: CROSS_SELL_ADD_NR_EVENTS.UPDATE_CART_ERROR,
                error: getErrorMessage(error),
            });
            captureError(error);
            clickMROCrossSellItemAdd(clickEvent, {
                ...clickAnalyticsParams,
                errorReason: getErrorMessage(error),
            });
            isAddInProgressRef.current = false;
            if (isMountedRef.current) {
                setIsAddInProgress(false);
                setCartToastData({
                    message: error instanceof Error && error.message ? error.message : OOPS_SOMETHING_WENT_WRONG,
                    show: true,
                });
            }
        }
    }, [apiHost, cartState.localCart, clickEvent, isMountedRef, setCartToastData, suggestion]);

    return { isAddInProgress, onAddClick };
};
