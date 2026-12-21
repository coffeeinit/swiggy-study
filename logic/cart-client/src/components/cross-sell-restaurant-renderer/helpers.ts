/* eslint-disable @typescript-eslint/naming-convention */
import { CrossSellRestaurantProps } from "@swiggy-private/cart-ui";
import { IColors, ITypographyV2 } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import {
    CouponCartCrossSellPrimitiveProperties,
    MARKETPLACE_BUSINESS_LINE,
    MARKETPLACE_CATEGORY,
    MARKETPLACE_ID,
    MROChildCartState,
    MROChildLocalCart,
    MRONativeLocalCart,
    NativeLocalCart,
} from "@swiggy-private/cart-types";
import { getBridgeSdk } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

import { normaliseId, getMROCartType } from "@cart-client/helpers/MROFoodCart";
import { getSuggestionRestaurantDetails } from "@cart-client/helpers/CartSuggestions";
import { CartSuggestionCard } from "@cart-client/interfaces/CartSuggestions";
import { CART_SUGGESTION_DEFAULT_CTA_TEXT } from "@cart-client/constants/CartSuggestions";

import { LOCAL_HOSTNAMES, MRO_CART_STATE_QUERY, MRO_CART_STATIC_PAGE_PATH } from "./constants";
import {
    SuggestionCustomisation,
    SuggestionCustomisationResponse,
} from "@cart-client/hooks/useCrossSellAddToMROCart/types";

const toCrossSellRestaurantText = (text: string, properties?: CouponCartCrossSellPrimitiveProperties) => ({
    text,
    variant: properties?.dls?.textVariant as keyof ITypographyV2 | undefined,
    color: properties?.dls?.textColor as keyof IColors | undefined,
    isStrikeThrough: properties?.style?.textDecoration === "line-through",
});

// Returns null when the card has nothing to show, so the widget renders nothing.
export const getCrossSellRestaurantProps = (
    card?: CartSuggestionCard,
): Omit<CrossSellRestaurantProps, "onAddClick"> | null => {
    const restaurantDetails = getSuggestionRestaurantDetails(card);
    if (!card || isEmpty(card.item?.item_name) || isEmpty(restaurantDetails) || isEmpty(card.local_cart_params)) {
        return null;
    }
    const { item, cta, price } = card;
    return {
        restaurantName: toCrossSellRestaurantText(restaurantDetails.restaurant_name, restaurantDetails.properties),
        title: toCrossSellRestaurantText(item.item_name, item.properties),
        imageId: item.item_image,
        vegType: item.is_veg,
        buttonText: cta?.[0]?.text || CART_SUGGESTION_DEFAULT_CTA_TEXT,
        prices: (price ?? []).map((entry) => toCrossSellRestaurantText(entry.text, entry.properties)),
        lottieFileName: card.lottie_id,
        description: item.description,
    };
};

// Field set mirrors _prepareUpdateMROChildCartPayloadFromGetLocalCart so the backend gets the native MRO child-cart contract.
export const mapBauLocalCartToMROChildCart = (localCart: NativeLocalCart): MROChildLocalCart => ({
    originalCartId: localCart.originalCartId,
    cartId: localCart.cart_id,
    cart_state: MROChildCartState.SELECTED,
    sld: localCart.sld,
    parent_restaurant_id: localCart.parent_restaurant_id,
    restaurantId: normaliseId(localCart.restaurantId),
    restaurantName: localCart.restaurantName,
    cart_saved_preferences: localCart.cart_saved_preferences,
    flowContext: localCart.flowContext,
    delivery_type_opt_in: localCart.delivery_type_opt_in,
    orderComment: localCart.orderComment,
    cutleryComments: localCart.cutleryComments,
    p_segment_id: localCart.p_segment_id,
    customer_selected_sla_option: localCart.customer_selected_sla_option,
    selected_sla_option: localCart.selected_sla_option,
    couponCode: localCart.couponCode,
    cart_update_coupon_request: localCart.cart_update_coupon_request,
    cartItems: localCart.cartItems,
});

// Same predicate as cart-ui's isItemCustomizable, but tolerant of the partial
// ApiMenuCartItem carried on the suggestion card (no hide_customisation field).
export const isSuggestionCustomizable = (suggestion?: CartSuggestionCard): boolean => {
    const item = suggestion?.local_cart_params;
    if (isEmpty(item)) {
        return false;
    }
    return (
        !isEmpty(item.valid_addons) ||
        !isEmpty(item.valid_variants?.variant_groups) ||
        !isEmpty(item.valid_variants_v2?.variant_groups)
    );
};

// Opens the native customize sheet (native reads valid_addons/valid_variants_v2 from the
// menuItem we pass) and resolves with the user's selection. Undefined when the user cancels.
export const getCustomisationFromNative = async (
    suggestion: CartSuggestionCard,
): Promise<SuggestionCustomisation | undefined> => {
    const restaurantDetails = getSuggestionRestaurantDetails(suggestion);
    const response: SuggestionCustomisationResponse | undefined = await getBridgeSdk().customiseCartItem({
        tenant: {
            marketplaceBusinessline: MARKETPLACE_BUSINESS_LINE.REGULAR,
            marketplaceCategory: MARKETPLACE_CATEGORY.FOOD,
            marketplaceId: MARKETPLACE_ID.SWIGGY,
            cartType: getMROCartType(),
        },
        data: {
            menuItem: { ...suggestion.local_cart_params },
            restaurantDetails: {
                id: restaurantDetails?.restaurant_id,
                name: restaurantDetails?.restaurant_name,
            },
            addNewItem: true,
        },
    });
    if (!response) {
        return undefined;
    }
    return { addons: response.addons, variants: response.variants };
};

// A card without restaurant details cannot become a child cart: callers must bail out
// instead of sending a selected-but-empty child cart to update-cart.
export const buildSuggestionChildCart = (
    localCart: NativeLocalCart,
    suggestion: CartSuggestionCard,
    customisation?: SuggestionCustomisation,
): MROChildLocalCart | null => {
    const restaurantDetails = getSuggestionRestaurantDetails(suggestion);
    if (isEmpty(restaurantDetails)) {
        return null;
    }
    return {
        cart_state: MROChildCartState.SELECTED,
        restaurantId: normaliseId(restaurantDetails?.restaurant_id),
        restaurantName: restaurantDetails?.restaurant_name ?? "",
        cartItems: [
            {
                ...suggestion.local_cart_params,
                quantity: Math.max(1, suggestion.local_cart_params.quantity ?? 1),
                ...(customisation?.addons ? { addons: customisation.addons } : {}),
                ...(customisation?.variants ? { variants: customisation.variants } : {}),
            },
        ],
        cart_saved_preferences: localCart.cart_saved_preferences,
        delivery_type_opt_in: localCart.delivery_type_opt_in,
        selected_sla_option: localCart.selected_sla_option,
        customer_selected_sla_option: localCart.customer_selected_sla_option,
    };
};

// Order-level fields from the BAU cart, plus the BAU cart and the suggested restaurant as two selected child carts.
// Returns null when the suggestion card has no restaurant details, so the caller can no-op.
export const buildBauToMROUpdateCartPayload = (
    localCart: NativeLocalCart,
    suggestion: CartSuggestionCard,
    customisation?: SuggestionCustomisation,
): MRONativeLocalCart | null => {
    const bauChildCart = mapBauLocalCartToMROChildCart(localCart);
    const suggestionChildCart = buildSuggestionChildCart(localCart, suggestion, customisation);
    if (!suggestionChildCart) {
        return null;
    }

    return {
        originalCartId: localCart.originalCartId ?? localCart.cart_id,
        cartId: localCart.cart_id,
        address_id: localCart.address_id,
        couponCode: localCart.couponCode,
        cart_update_coupon_request: localCart.cart_update_coupon_request,
        cartLatLong: localCart.cartLatLong,
        userLiveLat: localCart.userLiveLat,
        userLiveLng: localCart.userLiveLng,
        tipDetails: localCart.tipDetails,
        selected_drop_off_instruction_ids: localCart.selected_drop_off_instruction_ids,
        cart_journey_ctx: localCart.cart_journey_ctx,
        date: localCart.date,
        flowContext: localCart.flowContext,
        is_incognito_cart: localCart.is_incognito_cart,
        cart_type: localCart.cart_type,
        selected_rxids: [
            normaliseId(localCart.restaurantId),
            normaliseId(getSuggestionRestaurantDetails(suggestion)?.restaurant_id),
        ],
        child_carts: [bauChildCart, suggestionChildCart],
    };
};

export const buildMROAddSuggestionUpdateCartPayload = (
    localCart: MRONativeLocalCart,
    suggestion: CartSuggestionCard,
    customisation?: SuggestionCustomisation,
): MRONativeLocalCart | null => {
    const childCarts = localCart.child_carts ?? [];
    const suggestionChildCart = buildSuggestionChildCart(childCarts[0], suggestion, customisation);
    if (!suggestionChildCart) {
        return null;
    }
    return {
        ...localCart,
        selected_rxids: [
            ...(localCart.selected_rxids ?? []),
            normaliseId(getSuggestionRestaurantDetails(suggestion)?.restaurant_id),
        ],
        child_carts: [...childCarts, suggestionChildCart],
    };
};

// The BAU and MRO static pages share an origin, so the MRO page is derived from the current one.
export const getMROCartRedirectUrl = (): string => {
    const { hostname, origin } = window.location;
    // added for the local development, as the static page is not served from localhost, but the BAU cart is.
    if (LOCAL_HOSTNAMES.includes(hostname)) {
        return `${origin}/${MRO_CART_STATE_QUERY}`;
    }
    return `${origin}${MRO_CART_STATIC_PAGE_PATH}${MRO_CART_STATE_QUERY}`;
};
