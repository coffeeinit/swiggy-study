/* eslint-disable @typescript-eslint/naming-convention */
import { useContext, useRef, useState, useCallback, useMemo, useEffect } from "react";

// contexts
import {
    ApiContext,
    CheckoutActionTypes,
    CheckoutContext,
    GroupOrderCartContext,
    isEmpty,
} from "@swiggy-private/checkout-core";
import { CartContext } from "@cart-client/contexts/CartContext";
import { CartToastContext } from "@cart-client/contexts/CartToastContext";
import { CartSuggestionsContext } from "@cart-client/contexts/CartSuggestionsContext";
import { CartActionTypes } from "@cart-client/reducers/CartReducer";

// helpers
import { useMountedRef, captureError, randomStringIdGenerator, isValidNumber } from "@swiggy-private/core-ui";
import {
    autoSelectChildCartAfterDelete,
    isEmptyMROCart,
    getForceDeleteSurvivingLocalCart,
    isConfirmedEmptyMROCart,
    logMROEventsIntoNR,
    updateCartDataWithSelectedRxIds,
} from "@cart-client/helpers/MROFoodCart";
import {
    filterSelectedCartsForUpdateCartCallsFromLocalCart,
    prepareInternalWebLocalCartPayloadFromServerAndLocalCart,
} from "@cart-client/helpers/MROFoodCartPayloadPrep";
import {
    attachAdsCartVoucherCrossSellWidgetToUpdatePayload,
    mergeAdsCartVoucherCrossSellWidgetFromLocalCart,
} from "@cart-client/helpers/CouponCartCrossSell";
import {
    hasCartAddressChanged,
    isQuickCheckoutFlow,
    refreshQuickCheckoutParentCollection,
} from "@cart-client/helpers/QuickCheckoutCart";
import { syncStaleCartRefreshTimestampFromUpdateCartResponse } from "@cart-client/helpers/StaleCartRefresh";
import { attachCartRequestId } from "@cart-client/helpers/CartSuggestions";

// apis
import { updateCartPublic } from "@cart-client/apis/publicCart";

// interfaces
import { MROReviewedCart, MROUpdateCartData } from "@cart-client/interfaces/MROFoodCart";
import { MRONativeLocalCart } from "@swiggy-private/cart-types";

// constants
import { HTTP_STATUS_CODES } from "@cart-client/constants/index";
import { OOPS_SOMETHING_WENT_WRONG } from "@cart-client/constants/TextDict";
import { QuickCheckoutContext } from "@cart-client/contexts/QuickCheckoutContext";

interface MROUpdateCartState {
    updateCartInProgress: boolean;
    updateCartData?: MROUpdateCartData | null;
    updateCartError?: { httpStatusCode?: number };
}

type UseMROUpdateCartReturnType = [
    MROUpdateCartState,
    (data: NonNullable<MROUpdateCartState["updateCartData"]>) => Promise<MROReviewedCart | null | undefined>,
    VoidFunction,
    VoidFunction,
];

/**
 * MRO (Multi-Restaurant Order) cart update hook.
 *
 * Mirrors `usePerformCartUpdate`'s public shape (`[state, doUpdateCart, reloadCart, refreshStaleCart]`)
 * so `MROFoodCartActionProvider` can consume it exactly like the regular provider
 * consumes `usePerformCartUpdate`. Kept deliberately minimal — prefetch concerns from the
 * BAU hook are intentionally omitted; the failure toast and `created_from_group_cart` are
 * kept like BAU.
 */
export const usePerformMROFoodCartUpdate = (): UseMROUpdateCartReturnType => {
    const isMountedRef = useMountedRef();
    const apiContextValue = useContext(ApiContext);
    const { setCartState, cartState } = useContext(CartContext);
    const { isGroupCartFlow } = useContext(GroupOrderCartContext);
    const { setCartToastData } = useContext(CartToastContext);
    const { requestCartSuggestions, suggestionsRequestIdRef } = useContext(CartSuggestionsContext);
    const { refreshParentScreenOnRemount, setRefreshParentScreenOnRemount } = useContext(QuickCheckoutContext);
    const apiCallRef = useRef(false);
    const [updateCartState, setUpdateCartState] = useState<MROUpdateCartState>({ updateCartInProgress: false });
    const apiHost = apiContextValue.host.unwrap();

    const { checkoutState } = useContext(CheckoutContext);

    // isQuickCheckoutCartFlow - is cart flow for Quick Checkout Pages
    // isQuickCheckoutMROFoodCartFlow - is cart flow for MRO Food Cart Pages, user started with Quick Checkout but currently is on Full Page Cart view for Quick Checkout
    const [isQuickCheckoutCartFlow, isQuickCheckoutMROFoodCartFlow] = useMemo(() => {
        const isQuickCheckout = isQuickCheckoutFlow();
        const qcTypes = [CheckoutActionTypes.SHOW_QUICK_CHECKOUT];
        const mroTypes = [CheckoutActionTypes.SHOW_MRO_FOOD_CART, CheckoutActionTypes.SHOW_MRO_FOOD_COUPON_LISTING];
        return [
            isQuickCheckout && qcTypes.includes(checkoutState.type),
            isQuickCheckout && mroTypes.includes(checkoutState.type),
        ];
    }, [checkoutState.type]);

    // Address the cart currently holds, kept in a ref so `doUpdateCart` always compares
    // against the committed value. The address and OFO bottom sheets are native and resolve
    // long after the click that opened them, so their callbacks hold an older render's
    // closure — a ref keeps the comparison correct without rebuilding `doUpdateCart`.
    const localCartAddressId = (cartState.localCart as MRONativeLocalCart | null)?.address_id;
    const localCartAddressIdRef = useRef(localCartAddressId);
    useEffect(() => {
        localCartAddressIdRef.current = localCartAddressId;
    }, [localCartAddressId]);

    // for Magic Item timer backend uses a cache to track if magic items should be enabled/invalidated for a user
    // for BAU food cart a cart delete/flush or a new rxid cart both invalidated the cart and magic item was removed from cache
    // for MRO food cart we have restaurant select/unselect operation + restaurant cart can deleted in case all item OOS/RX closed/user removed all items
    // we need to pass a flag - is_child_cart_delete_operation_performed to backend to tell if a child_cart was actually deleted or user just did select/unselect
    const localCartLengthRef = useRef(0);
    useEffect(() => {
        localCartLengthRef.current = (cartState.localCart as MRONativeLocalCart | null)?.child_carts?.length ?? 0;
    }, [cartState.localCart]);

    // flag to perform refresh from MRO for Quick Checkout after cart update
    // this is needed to handle the case where user clicks on clear cart button,
    // then the webview will get closed and we cannot refresh as no MRO --> QC will happen
    const performRefreshFromMROForQuickCheckout = useRef(false);
    useEffect(() => {
        performRefreshFromMROForQuickCheckout.current = isQuickCheckoutMROFoodCartFlow && refreshParentScreenOnRemount;
    }, [isQuickCheckoutMROFoodCartFlow, refreshParentScreenOnRemount]);

    // Late-bound: performCartUpdate is defined below and depends on handleUpdateCartSuccess.
    const performCartUpdateRef = useRef<
        ((updateCartData: MROUpdateCartData, isForceDeleteRecovery?: boolean) => Promise<MROReviewedCart | null>) | null
    >(null);

    /**
     * Internal function to handle the cart update success.
     * It updates the local cart with the new cart data.
     * If the response is empty, then it clears the local cart.
     * If the response is not empty, then it updates the local cart.
     * `isForceDeleteRecovery` is true only for the recovery call, so it never recovers again.
     */
    const handleUpdateCartSuccess = useCallback(
        async (
            response: MROReviewedCart,
            localCart: MROUpdateCartData,
            isForceDeleteRecovery: boolean,
        ): Promise<void> => {
            if (!isEmpty(response)) {
                // if the response is empty, then clear the local cart
                if (isEmptyMROCart(response.data)) {
                    // Force-delete with survivors: re-send them once. Anything else clears as before.
                    const survivingLocalCart = isConfirmedEmptyMROCart(response)
                        ? getForceDeleteSurvivingLocalCart(response, localCart as MRONativeLocalCart)
                        : null;
                    if (survivingLocalCart && !isEmptyMROCart(survivingLocalCart) && !isForceDeleteRecovery) {
                        logMROEventsIntoNR({
                            type: "mro_force_delete_recovery_update_cart",
                            survivingRxIds: JSON.stringify(survivingLocalCart.selected_rxids ?? []),
                            survivingChildCount: survivingLocalCart.child_carts?.length ?? 0,
                        });
                        // Release the guard; the recovery call re-enters performCartUpdate.
                        apiCallRef.current = false;
                        await performCartUpdateRef.current?.(
                            mergeAdsCartVoucherCrossSellWidgetFromLocalCart(
                                survivingLocalCart,
                                cartState.localCart as MRONativeLocalCart,
                            ),
                            true,
                        );
                        return;
                    }
                    syncStaleCartRefreshTimestampFromUpdateCartResponse(response, true);
                    setCartState({
                        type: CartActionTypes.CLEAR_LOCAL_CART,
                        payload: { reviewedCart: response },
                    });
                    return;
                }

                syncStaleCartRefreshTimestampFromUpdateCartResponse(response, false);

                // if the response is not empty, then update the local cart
                setCartState({
                    type: CartActionTypes.UPDATE_CART,
                    payload: {
                        uniqueIdForCart: randomStringIdGenerator(),
                        localCart: prepareInternalWebLocalCartPayloadFromServerAndLocalCart(
                            response,
                            localCart as MRONativeLocalCart,
                        ),
                        reviewedCart: response,
                    },
                });
            }
        },
        [cartState.localCart, setCartState],
    );

    /**
     * Internal function to perform the cart update.
     */
    const performCartUpdate = useCallback(
        async (updateCartData: MROUpdateCartData, isForceDeleteRecovery = false): Promise<MROReviewedCart | null> => {
            if (!isMountedRef.current || apiCallRef.current || !updateCartData) {
                return null;
            }

            apiCallRef.current = true;
            try {
                // A deleted child cart can leave no tab selected; auto-select one so we don't
                // send an update with zero selected carts.
                updateCartData = autoSelectChildCartAfterDelete(updateCartData);
                // All child carts, not only the selected ones, so the backend sees every restaurant in the cart.
                requestCartSuggestions(updateCartData as MRONativeLocalCart, true);

                const filterSelectedCarts = filterSelectedCartsForUpdateCartCallsFromLocalCart(
                    mergeAdsCartVoucherCrossSellWidgetFromLocalCart(
                        updateCartData as MRONativeLocalCart,
                        cartState.localCart as MRONativeLocalCart,
                    ),
                );
                const withVoucher = {
                    ...attachAdsCartVoucherCrossSellWidgetToUpdatePayload(filterSelectedCarts),
                    created_from_group_cart: isGroupCartFlow,
                };
                const updateCartParams = attachCartRequestId(withVoucher, suggestionsRequestIdRef.current);
                const updateCartResponse = await updateCartPublic<MROReviewedCart>(apiHost, updateCartParams);
                // fetchData swallows HTTP errors (4xx/5xx) and returns {} (empty object).
                // Only intercept the HTTP error case: empty response with no statusCode.
                if (updateCartResponse?.statusCode === undefined && isEmpty(updateCartResponse?.data)) {
                    if (isMountedRef.current) {
                        apiCallRef.current = false;
                        setUpdateCartState({ updateCartInProgress: false });
                        setCartToastData({ message: OOPS_SOMETHING_WENT_WRONG, show: true });
                    }
                    return null;
                }
                if (performRefreshFromMROForQuickCheckout.current && isEmptyMROCart(updateCartResponse?.data)) {
                    refreshQuickCheckoutParentCollection();
                }
                const updatedCartData = updateCartDataWithSelectedRxIds(updateCartData, updateCartResponse);
                await handleUpdateCartSuccess(updateCartResponse, updatedCartData, isForceDeleteRecovery);
                if (isMountedRef.current) {
                    apiCallRef.current = false;
                    setUpdateCartState({ updateCartInProgress: false });
                }
                return updateCartResponse;
            } catch (e) {
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                const errorObj = e as { status?: number; error?: { status?: number } };
                const httpStatusCode = errorObj?.status ?? errorObj?.error?.status;
                const updateCartError =
                    httpStatusCode === HTTP_STATUS_CODES.TOO_MANY_REQUESTS ? { httpStatusCode } : undefined;
                if (isMountedRef.current) {
                    apiCallRef.current = false;
                    setUpdateCartState({ updateCartData: null, updateCartInProgress: false, updateCartError });
                }
                captureError(e);
                return null;
            }
        },
        [
            apiHost,
            cartState.localCart,
            handleUpdateCartSuccess,
            isGroupCartFlow,
            isMountedRef,
            setCartToastData,
            requestCartSuggestions,
            suggestionsRequestIdRef,
        ],
    );
    performCartUpdateRef.current = performCartUpdate;

    /**
     * Main function to perform the cart update.
     * It takes the updateCartData and performs the cart update.
     * Internally filtering out the unselected carts from the local cart for the update-cart API call.
     * An address change also refreshes the quick checkout parent collection, which goes stale on it.
     */
    const doUpdateCart = useCallback(
        async (updateCartData: MROUpdateCartData): Promise<MROReviewedCart | null | undefined> => {
            if (isMountedRef.current && !updateCartState.updateCartInProgress) {
                if (isQuickCheckoutMROFoodCartFlow) {
                    // Only address is checked: the parent APP collection screen renders SLA and
                    // serviceability itself, so it goes stale on a change. Every other cart field
                    // (coupon, tip, quantity) reaches quick checkout through the shared CartContext.
                    // callers spread the whole local cart, so only a value diff marks an address change
                    const isAddressUpdate = hasCartAddressChanged(
                        updateCartData?.address_id,
                        localCartAddressIdRef.current,
                    );
                    // full page cart: flag before the API call, user can go back to quick checkout mid-update
                    if (isAddressUpdate) {
                        setRefreshParentScreenOnRemount(true);
                    }
                }

                // if the child carts length is less than the local cart length, then we need to tell backend if a child_cart was actually deleted
                // this is needed for magic item timer backend to invalidate the cache for the user in case of cart delete operation
                const childCartsLength = updateCartData?.child_carts?.length ?? 0;
                if (!isEmpty(updateCartData) && isValidNumber(childCartsLength)) {
                    updateCartData.is_child_cart_delete_operation_performed =
                        childCartsLength < localCartLengthRef.current;
                }

                setUpdateCartState({ updateCartInProgress: true, updateCartData });
                return await performCartUpdate(updateCartData);
            }
        },
        [
            isMountedRef,
            updateCartState.updateCartInProgress,
            performCartUpdate,
            isQuickCheckoutMROFoodCartFlow,
            setRefreshParentScreenOnRemount,
        ],
    );

    /**
     * reloadCart is used to reload the cart after a cart update.
     */
    const reloadCart = useCallback(async () => {
        if (isMountedRef.current && !updateCartState.updateCartInProgress) {
            // for quick checkout we don't want to reload cart as it is a partial webview on app discovery
            // we want to tell app to refresh the parent collection which will also refresh webview
            // specifically being used on login and error reload cart cases
            if (isQuickCheckoutCartFlow) {
                refreshQuickCheckoutParentCollection();
                return;
            } else if (isQuickCheckoutMROFoodCartFlow) {
                setRefreshParentScreenOnRemount(true);
            }
            setUpdateCartState({ updateCartInProgress: true, updateCartData: { ...cartState.localCart } });
            // performCartUpdate takes the hook's UpdateCartData queue shape; the BAU
            // localCart is assignable. It is re-cast to MRONativeLocalCart at the API call.
            await performCartUpdate({ ...(cartState.localCart as MRONativeLocalCart) });
        }
    }, [
        isMountedRef,
        updateCartState.updateCartInProgress,
        isQuickCheckoutCartFlow,
        isQuickCheckoutMROFoodCartFlow,
        cartState.localCart,
        performCartUpdate,
        setRefreshParentScreenOnRemount,
    ]);

    /** Stale-cart auto refresh — posts update-cart with current local cart (no loading state). */
    const refreshStaleCart = useCallback(async () => {
        if (!isMountedRef.current || apiCallRef.current || isEmpty(cartState.localCart)) {
            return;
        }

        await performCartUpdate({ ...(cartState.localCart as MRONativeLocalCart) });
    }, [isMountedRef, cartState.localCart, performCartUpdate]);

    return [updateCartState, doUpdateCart, reloadCart, refreshStaleCart];
};
