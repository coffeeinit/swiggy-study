/* eslint-disable @typescript-eslint/naming-convention */
import { useCallback, useContext, useMemo, useState } from "react";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

// hooks
import { usePLCakeMessageAnalytics } from "@cart-client/hooks/usePLCakeMessageAnalytics";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import { CartItemNameItem, getItemNameText, getNameIconVegType } from "@swiggy-private/cart-ui";
import {
    buildCartItemsWithCakeMessage,
    getPLRegularCartItems,
    getUpdatedLocalCartForItems,
} from "@cart-client/helpers/PLCartItemActions";
import {
    clearMROLocalCart,
    effectiveServerCartComputer,
    getMROChildCartRestaurantId,
    isMROFlow,
    normaliseId,
} from "@cart-client/helpers/MROFoodCart";
import { PLCartItemNRState, recordPLCartItemEvent } from "@cart-client/helpers/PLCartItemNREvents";

// constants
import { DEFAULT_VALUES, ItemTags } from "@cart-client/hooks/useAddCakeMessage/constants";

// types
import {
    ApiMenuCartItem,
    FilterCakeItems,
    MRONativeLocalCart,
    NativeLocalCart,
    PLCartItemDetails,
    PLCartItemFooterAddMessageOnCake,
    PLRegularCartItem,
} from "@swiggy-private/cart-types";
import { AddCakeMessageWidgetType } from "@cart-client/interfaces/Cart";

interface UsePLCakeMessageProps {
    details?: PLCartItemDetails[];
    restaurantId?: string | number;
    // The PL footer node is the widget source; null when the BE did not send one.
    cakeNode: PLCartItemFooterAddMessageOnCake | null;
}

interface ExpandedCakeItem {
    item: PLRegularCartItem;
    localCartParams: ApiMenuCartItem;
    finalPrice: number;
    index: number;
}

// PL-native twin of useAddCakeMessage: cake items are read from PL item nodes
// (item_tags + localCartParams), never from legacy cart_menu_items.
export const usePLCakeMessage = ({ details, restaurantId, cakeNode }: UsePLCakeMessageProps) => {
    const { cartState } = useContext(CartContext);
    const { doUpdateCart } = useContext(UpdateCartContext);

    const { localCart: parentLocalCart, reviewedCart: parentCartResponse } = cartState;

    // cartId/originalCartId are cart-level analytics fields, not item data.
    const cartResponse = useMemo(
        () => effectiveServerCartComputer(parentCartResponse, isMROFlow(), restaurantId),
        [parentCartResponse, restaurantId],
    );
    const cartId = cartResponse?.cartId;
    const originalCartId = cartResponse?.originalCartId;

    const [cakeMessageHalfCardState, setCakeMessageHalfCardState] = useState({
        showSelectCakeHalfCard: false,
        showAddCakeMessageHalfCard: false,
    });
    const [isScrolled, setIsScrolled] = useState<boolean>(false);

    const config = cakeNode?.config;

    const PMMBanner = useMemo(
        () =>
            !isEmpty(cakeNode) && !isEmpty(config?.PMM_widget)
                ? { arrowColor: config?.PMM_widget?.arrow_color, imageId: config?.PMM_widget?.image_id }
                : {},
        [cakeNode, config],
    );
    const maxNumberOfCakesAllowed = config?.max_number_of_cakes_allowed || DEFAULT_VALUES.MAX_NUMBER_OF_CAKES_ALLOWED;
    const maxCharactersPerCakeMessage =
        config?.max_characters_limit_per_cake_message || DEFAULT_VALUES.MAX_CHARACTERS_PER_CAKE_MESSAGE;
    const predefinedWordsForCakeMessage =
        config?.predefined_words_for_cake_message || DEFAULT_VALUES.PREDEFINED_WORDS_FOR_CAKE_MESSAGE;

    const filterCakeItems: FilterCakeItems[] = useMemo(() => {
        const cakeItems = getPLRegularCartItems(details ?? []).filter(
            (item) => !item.unavailable && item.item_tags?.includes(ItemTags.CAKE_MESSAGE_ON_CAKE),
        );

        // Quantity > 1 expands into one entry per unit; `index` addresses that unit's message slot.
        const expandedCakeItems: ExpandedCakeItem[] = cakeItems.flatMap((item) => {
            const localCartParams = (item.localCartParams ?? {}) as ApiMenuCartItem;
            const quantity = item.quantity ?? 0;
            if (quantity <= 1) {
                return [{ item, localCartParams, finalPrice: localCartParams.final_price ?? 0, index: 0 }];
            }
            return Array.from({ length: quantity }, (_, index) => ({
                item,
                localCartParams,
                finalPrice: (localCartParams.final_price ?? 0) / quantity,
                index,
            }));
        });

        const sortedCakeItems = [...expandedCakeItems].sort((a, b) => b.finalPrice - a.finalPrice);
        const slicedItems = sortedCakeItems.slice(0, maxNumberOfCakesAllowed);

        const menuItemIdCount: Record<string, number> = {};
        slicedItems.forEach(({ localCartParams }) => {
            const menuItemId = String(localCartParams.menu_item_id ?? "");
            menuItemIdCount[menuItemId] = (menuItemIdCount[menuItemId] || 0) + 1;
        });
        const menuItemIdCurrentIndex: Record<string, number> = {};

        return slicedItems.map(({ item, localCartParams, finalPrice, index }) => {
            const menuItemId = String(localCartParams.menu_item_id ?? "");
            let currentIndex: number | undefined;
            if (menuItemIdCount[menuItemId] > 1) {
                menuItemIdCurrentIndex[menuItemId] = (menuItemIdCurrentIndex[menuItemId] || 0) + 1;
                currentIndex = menuItemIdCurrentIndex[menuItemId];
            }
            const nameNodes = (item.name ?? []) as CartItemNameItem[];
            // CartItem's required fields are not satisfiable from ApiMenuCartItem; the cake
            // halfcards read only the fields mapped here (legacy spreads full CartItems).
            return {
                ...localCartParams,
                item_id: item.item_id,
                unId: item.uuid,
                name: getItemNameText(nameNodes) || localCartParams.name || "",
                isVeg: getNameIconVegType(nameNodes),
                cloudinaryImageId: item.image_id ?? localCartParams.cloudinaryImageId,
                quantity: 1,
                finalPrice,
                index,
                currentIndex,
            } as unknown as FilterCakeItems;
        });
    }, [details, maxNumberOfCakesAllowed]);

    const showAddCakeMessagePill = !isEmpty(cakeNode) && !isEmpty(filterCakeItems);

    const isEditState = useMemo(
        () =>
            filterCakeItems.some(
                (item) =>
                    Array.isArray(item?.customer_request_messages) && item.customer_request_messages.some(Boolean),
            ),
        [filterCakeItems],
    );
    const pillText = isEditState ? AddCakeMessageWidgetType.EDIT : AddCakeMessageWidgetType.ADD;

    const cakeItemIds = filterCakeItems.map((item) => item?.menu_item_id || "");
    const context = JSON.stringify({ cartId, originalCartId, cakeItemIds });

    const {
        onAddCakeMessagePillImpression,
        onAddCakeMessagePillClick,
        onHalfCardImpression,
        onMessageHalfCardImpression,
        onHalfCardClick,
        onMessageHalfCardClick,
    } = usePLCakeMessageAnalytics({
        context,
        pillText,
        showSelectCakeHalfCard: cakeMessageHalfCardState.showSelectCakeHalfCard,
        showAddCakeMessageHalfCard: cakeMessageHalfCardState.showAddCakeMessageHalfCard,
    });

    const handleAddCakeMessageClick = useCallback(() => {
        onAddCakeMessagePillClick();
        if (isEmpty(filterCakeItems)) {
            setCakeMessageHalfCardState({ showSelectCakeHalfCard: false, showAddCakeMessageHalfCard: false });
        } else if (filterCakeItems.length === 1) {
            setCakeMessageHalfCardState({ showSelectCakeHalfCard: false, showAddCakeMessageHalfCard: true });
        } else {
            setCakeMessageHalfCardState({ showSelectCakeHalfCard: true, showAddCakeMessageHalfCard: false });
        }
    }, [filterCakeItems, onAddCakeMessagePillClick]);

    const submitCakeMessage = useCallback(
        (unId: string, messageArray: string[]) => {
            setCakeMessageHalfCardState({ showSelectCakeHalfCard: false, showAddCakeMessageHalfCard: false });

            const isMRO = isMROFlow() && !isEmpty(restaurantId);
            let existingCartItems: ApiMenuCartItem[] | undefined;
            if (isMRO) {
                const mroLocalCart = parentLocalCart as MRONativeLocalCart | null;
                const targetChild = mroLocalCart?.child_carts?.find(
                    (child) => normaliseId(getMROChildCartRestaurantId(child)) === normaliseId(restaurantId),
                );
                existingCartItems = targetChild?.cartItems as ApiMenuCartItem[] | undefined;
            } else {
                existingCartItems = (parentLocalCart as NativeLocalCart | null)?.cartItems as
                    | ApiMenuCartItem[]
                    | undefined;
            }

            const cartItems = buildCartItemsWithCakeMessage(details ?? [], unId, messageArray, existingCartItems);
            if (cartItems === null) {
                recordPLCartItemEvent(PLCartItemNRState.ACTION_ABORTED, {
                    reason: "missing_local_cart_params",
                    uuid: String(unId),
                });
                return;
            }

            const { updatedLocalCart, shouldClearMROLocalCart } = getUpdatedLocalCartForItems({
                localCart: parentLocalCart as NativeLocalCart | MRONativeLocalCart | null,
                cartItems,
                isMRO,
                restaurantId,
            });
            if (shouldClearMROLocalCart) {
                clearMROLocalCart();
            }
            doUpdateCart(updatedLocalCart).catch(() => {
                // Legacy parity: cake-message submit failures are swallowed.
            });
        },
        [details, parentLocalCart, doUpdateCart, restaurantId],
    );

    return {
        showAddCakeMessagePill,
        isEditState,
        handleAddCakeMessageClick,
        cakeMessageHalfCardState,
        setCakeMessageHalfCardState,
        filterCakeItems,
        PMMBanner,
        maxCharactersPerCakeMessage,
        predefinedWordsForCakeMessage,
        isScrolled,
        setIsScrolled,
        submitCakeMessage,
        onAddCakeMessagePillImpression,
        onHalfCardImpression,
        onMessageHalfCardImpression,
        onMessageHalfCardClick,
        onHalfCardClick,
        pillText,
    };
};
