/* eslint-disable @typescript-eslint/naming-convention */
import { ApiMenuCartItem, MRONativeLocalCart, NativeLocalCart } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";
import { CART_SUGGESTIONS_CLIENT_ID } from "@cart-client/constants/CartSuggestions";
import {
    CartSuggestionCard,
    CartSuggestionsCartItem,
    CartSuggestionsRequest,
    CartSuggestionsUpdateCartParams,
    NormalisedSuggestionRestaurant,
} from "@cart-client/interfaces/CartSuggestions";

// The suggestions payload ships quantity 0, so any non-positive count means one unit.
const getItemIdsByQuantity = (cartItems?: ApiMenuCartItem[]): string[] =>
    (cartItems ?? []).flatMap((item) => Array<string>(Math.max(1, item.quantity ?? 1)).fill(String(item.menu_item_id)));

// item_ids repeats an id once per unit of quantity.
export const getCartSuggestionsCartItems = (params: CartSuggestionsUpdateCartParams): CartSuggestionsCartItem[] => {
    const childCarts = (params as MRONativeLocalCart)?.child_carts;
    const carts: NativeLocalCart[] = Array.isArray(childCarts) ? childCarts : [params as NativeLocalCart];

    return carts
        .map((cart) => ({
            restaurant_id: String(cart?.restaurantId ?? ""),
            item_ids: getItemIdsByQuantity(cart?.cartItems),
        }))
        .filter((cartItem) => !isEmpty(cartItem.restaurant_id) && !isEmpty(cartItem.item_ids));
};

export const attachCartRequestId = <T extends object>(params: T, requestId?: string): T => {
    if (isEmpty(requestId)) {
        return params;
    }
    return { ...params, request_id: requestId };
};

export const getCartSuggestionsRequestBody = (
    cartItems: CartSuggestionsCartItem[],
    requestId: string,
): CartSuggestionsRequest => ({
    restaurant_id: cartItems[0]?.restaurant_id ?? "",
    request_context: {
        request_id: requestId,
        client_id: CART_SUGGESTIONS_CLIENT_ID,
    },
    items: Array.from(new Set(cartItems.flatMap((cartItem) => cartItem.item_ids))).map((id) => ({ id })),
    cart_items: cartItems,
});

export const getSuggestionRestaurantDetails = (
    card?: CartSuggestionCard,
): NormalisedSuggestionRestaurant | undefined => {
    const details = card?.restaurant_details;
    if (!details) {
        return undefined;
    }
    const restaurant_id = details.restaurant_id;
    const restaurant_name = details.restaurant_name;
    if (isEmpty(restaurant_id) || isEmpty(restaurant_name)) {
        return undefined;
    }
    return { restaurant_id, restaurant_name, properties: details.properties };
};
