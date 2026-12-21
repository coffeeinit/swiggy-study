/* eslint-disable @typescript-eslint/naming-convention */
import { useCallback, useContext, useState } from "react";

// Types
import {
    ApiMenuCartItem,
    DishStyle,
    MRONativeLocalCart,
    NativeLocalCart,
    PLCartItemDetails,
    RestaurantDetails,
} from "@swiggy-private/cart-types";
import { QTY_CHANGE_ACTION_TYPE } from "@swiggy-private/cart-ui";

// Contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

// Utils
import { GlobalHeaderState, SwgyHeaderKeysList, getBridgeSdk } from "@swiggy-private/checkout-core";
import { isWebPlatform } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

// Helpers
import {
    buildCartItemsFromPLDetails,
    findPLItemByUuid,
    getUpdatedLocalCartForItems,
    mergePLCustomisedCartItems,
} from "@cart-client/helpers/PLCartItemActions";
import { clearMROLocalCart, getMROCartType, isMROFlow } from "@cart-client/helpers/MROFoodCart";
import {
    PLCartItemNRState,
    PLCartItemUpdateAction,
    PLCustomiseBridgeStatus,
    recordPLCartItemEvent,
} from "@cart-client/helpers/PLCartItemNREvents";

interface UsePLCartItemActionsProps {
    details: PLCartItemDetails[];
    restaurantId?: string | number;
    restaurantDetails?: RestaurantDetails;
    dishStyle?: DishStyle;
}

interface PLCustomisableLocalCartParams extends ApiMenuCartItem {
    variants_price?: string;
}

export const usePLCartItemActions = ({
    details,
    restaurantId,
    restaurantDetails,
    dishStyle,
}: UsePLCartItemActionsProps) => {
    const { doUpdateCart, updateCartInProgress } = useContext(UpdateCartContext);
    const {
        cartState: { localCart },
    } = useContext(CartContext);
    const [updatingItemUuid, setUpdatingItemUuid] = useState<string | null>(null);

    const dispatchCartItemsUpdate = useCallback(
        async (cartItems: ApiMenuCartItem[], action: PLCartItemUpdateAction) => {
            const isMRO = isMROFlow() && !isEmpty(restaurantId);
            if (!isMRO && isEmpty(cartItems)) {
                getBridgeSdk().clearLocalCart({
                    tenant: {
                        marketplaceBusinessline: "Regular",
                        marketplaceCategory: "Food",
                        marketplaceId: 1,
                    },
                });
            }

            const { updatedLocalCart, shouldClearMROLocalCart } = getUpdatedLocalCartForItems({
                localCart: localCart as NativeLocalCart | MRONativeLocalCart | null,
                cartItems,
                isMRO,
                restaurantId,
            });
            if (shouldClearMROLocalCart) {
                clearMROLocalCart();
            }
            const updateStart = Date.now();
            try {
                await doUpdateCart(updatedLocalCart);
            } catch (error) {
                recordPLCartItemEvent(PLCartItemNRState.UPDATE_CART_FAILED, {
                    action,
                    itemCount: String(cartItems.length),
                    latencyMs: String(Date.now() - updateStart),
                    errorName: (error as Error)?.name ?? "UnknownError",
                    errorMessage: (error as Error)?.message ?? "",
                });
                throw error;
            }
            recordPLCartItemEvent(PLCartItemNRState.UPDATE_CART_SUCCESS, {
                action,
                itemCount: String(cartItems.length),
                latencyMs: String(Date.now() - updateStart),
            });
        },
        [localCart, restaurantId, doUpdateCart],
    );

    // Shared by quantity changes and removals: a removal is simply an update with
    // newQuantity 0, which drops the item from the payload entirely.
    const updateItemQuantity = useCallback(
        async (uuid: string | undefined, newQuantity: number, action: PLCartItemUpdateAction) => {
            if (updateCartInProgress || isEmpty(uuid)) {
                return;
            }

            const item = findPLItemByUuid(details, uuid);
            if (!item) {
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: "item_not_found",
                    uuid: String(uuid),
                });
                return;
            }

            const cartItems = buildCartItemsFromPLDetails(details, uuid, newQuantity);
            // null means abort; [] is a valid empty-cart update (e.g. last item removed),
            // so this must stay a null check rather than isEmpty.
            if (cartItems === null) {
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: "missing_local_cart_params",
                    uuid: String(uuid),
                });
                return;
            }

            setUpdatingItemUuid(uuid);
            try {
                await dispatchCartItemsUpdate(cartItems, action);
            } catch (error) {
                setUpdatingItemUuid(null);
                throw error;
            }
            setUpdatingItemUuid(null);
        },
        [details, updateCartInProgress, dispatchCartItemsUpdate],
    );

    const onItemQuantityChange = useCallback(
        async (uuid: string | undefined, action: QTY_CHANGE_ACTION_TYPE) => {
            const item = findPLItemByUuid(details, uuid);
            // Unavailable items render no stepper; this guard is defense-in-depth for
            // stale UIs or stray calls so an OOS item can never be re-added.
            if (item?.unavailable) {
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: "item_unavailable",
                    uuid: String(uuid),
                });
                return;
            }

            const currentQuantity = item?.quantity ?? item?.localCartParams?.quantity ?? 0;
            const newQuantity = action === QTY_CHANGE_ACTION_TYPE.INCREMENT ? currentQuantity + 1 : currentQuantity - 1;
            if (newQuantity < 0) {
                return;
            }

            await updateItemQuantity(uuid, newQuantity, PLCartItemUpdateAction.QUANTITY_CHANGE);
        },
        [details, updateItemQuantity],
    );

    const onItemRemove = useCallback(
        async (uuid: string | undefined) => {
            await updateItemQuantity(uuid, 0, PLCartItemUpdateAction.REMOVE);
        },
        [updateItemQuantity],
    );

    const onItemCustomisation = useCallback(
        async (uuid: string | undefined, addNewItem = false): Promise<void> => {
            if (updateCartInProgress || isEmpty(uuid)) {
                return;
            }

            const item = findPLItemByUuid(details, uuid);
            if (!item || isEmpty(item.localCartParams)) {
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: item ? "missing_local_cart_params" : "item_not_found",
                    uuid: String(uuid),
                });
                return;
            }

            const localCartParams = item.localCartParams as PLCustomisableLocalCartParams;
            const basePrice =
                Number(localCartParams.base_price) > 0
                    ? (localCartParams.base_price as number)
                    : Number(localCartParams.variants_price || 0);

            setUpdatingItemUuid(uuid);
            const bridgeStart = Date.now();
            try {
                const response = await getBridgeSdk().customiseCartItem({
                    tenant: {
                        marketplaceBusinessline: "Regular",
                        marketplaceCategory: "Food",
                        marketplaceId: 1,
                        ...(isMROFlow() ? { cartType: getMROCartType() } : {}),
                    },
                    data: {
                        menuItem: { ...localCartParams, base_price: basePrice },
                        restaurantDetails: {
                            id: restaurantDetails?.id,
                            name: restaurantDetails?.name,
                            dish_style: dishStyle || {},
                        },
                        addNewItem,
                    },
                });

                const platform = GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "";
                if (!response || (isEmpty(response) && isWebPlatform(platform))) {
                    recordPLCartItemEvent(PLCartItemNRState.CUSTOMISE_BRIDGE_COMPLETED, {
                        status: PLCustomiseBridgeStatus.EMPTY_RESPONSE,
                        latencyMs: String(Date.now() - bridgeStart),
                        platform,
                        addNewItem: String(addNewItem),
                    });
                    setUpdatingItemUuid(null);
                    return;
                }
                recordPLCartItemEvent(PLCartItemNRState.CUSTOMISE_BRIDGE_COMPLETED, {
                    status: PLCustomiseBridgeStatus.SUCCESS,
                    latencyMs: String(Date.now() - bridgeStart),
                    platform,
                    addNewItem: String(addNewItem),
                });

                const cartItems = mergePLCustomisedCartItems({
                    details,
                    targetUuid: uuid,
                    customisation: { addons: response.addons, variants: response.variants },
                    addNewItem,
                });
                if (isEmpty(cartItems)) {
                    recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                        reason: "missing_local_cart_params",
                        uuid: String(uuid),
                    });
                    setUpdatingItemUuid(null);
                    return;
                }

                await dispatchCartItemsUpdate(cartItems, PLCartItemUpdateAction.CUSTOMISE);
                setUpdatingItemUuid(null);
            } catch (error) {
                recordPLCartItemEvent(PLCartItemNRState.CUSTOMISE_BRIDGE_COMPLETED, {
                    status: PLCustomiseBridgeStatus.ERROR,
                    latencyMs: String(Date.now() - bridgeStart),
                    platform: GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "",
                    addNewItem: String(addNewItem),
                });
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: "customise_bridge_error",
                    uuid: String(uuid),
                });
                setUpdatingItemUuid(null);
            }
        },
        [details, updateCartInProgress, restaurantDetails, dishStyle, dispatchCartItemsUpdate],
    );

    return {
        onItemQuantityChange,
        onItemCustomisation,
        onItemRemove,
        updatingItemUuid,
        updateCartInProgress,
    };
};

export default usePLCartItemActions;
