import { useContext, useMemo, useRef } from "react";

import {
    CheckoutContext,
    CouponListingActionPayload,
    CouponPageType,
    recordNREventInstrumentLinking,
} from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { GiftingReviewedCart } from "@cart-client/interfaces/GiftingCart";
import { getRestaurantId } from "@cart-client/helpers/Cart";
import {
    getMROChildCartByRestaurantId,
    getMROChildCartRestaurantId,
    getMROChildCarts,
    logMROEventsIntoNR,
    getMROCouponListingFetchTarget,
    wrapMROChildCartAsReviewCartDataObject,
} from "@cart-client/helpers/MROFoodCart";

type ListingCartResponse = ReviewedCart | MROReviewedCart | GiftingReviewedCart | null;

export type TabbedSubpage = CouponPageType.RESTAURANT_COUPON_LISTING | CouponPageType.PAYMENT_COUPON_LISTING;

/**
 * The final restaurant id (rxId) for every API call the coupon handlers make. The handlers only read these and never
 * work an id out themselves.
 *
 * | Tab                       | scopedRxId                  | typedApplyRxId                      |
 * | ------------------------- | --------------------------- | ----------------------------------- |
 * | Restaurant tab (MRO)      | entry restaurant, else 1st  | same as scopedRxId                  |
 * | Payment tab (MRO)         | none (parent cart)          | entry restaurant, else 1st child    |
 * | Either tab (single cart)  | the cart's restaurant       | same as scopedRxId                  |
 */
export interface CouponHandlerRxIds {
    /**
     * Used for remove, a tapped coupon apply, the payment-offer linking session and analytics.
     * It is the restaurant the tab's coupons belong to. It is empty on the MRO payment tab, because a payment coupon
     * is applied on the parent cart and a restaurant id would make it read as a restaurant coupon.
     */
    scopedRxId?: string;
    /**
     * Used when the user types a code. A typed code could be a restaurant coupon even on the payment tab, so the MRO
     * apply still needs a restaurant: the tab's own, else the one the listing was opened from, else the first child.
     */
    typedApplyRxId?: string;
}

export interface CouponListingScope {
    cartResponse: ListingCartResponse;
    cartTotal: number;
    /** Fetch target restaurant. Empty on the MRO payment tab (parent cart). */
    restaurantId: string;
    /** MRO only: number of restaurants in the parent cart, sent with the coupon fetch. */
    childCartCount?: number;
    rxIds: CouponHandlerRxIds;
}

export type CouponListingScopes = Record<TabbedSubpage, CouponListingScope>;

const noScope: CouponListingScope = { cartResponse: null, cartTotal: 0, restaurantId: "", rxIds: {} };
const noScopes: CouponListingScopes = {
    [CouponPageType.RESTAURANT_COUPON_LISTING]: noScope,
    [CouponPageType.PAYMENT_COUPON_LISTING]: noScope,
};

const buildListingScopes = (
    parentCartResponse: ListingCartResponse,
    isMROCart: boolean,
    entryRestaurantId: string | number | undefined,
): CouponListingScopes => {
    const parentCart = parentCartResponse as MROReviewedCart;
    const childCarts = isMROCart ? getMROChildCarts(parentCart) : [];
    // MRO only. The restaurant the listing was opened from (savings corner), else the first child cart.
    // The restaurant tab fetches coupons for it and a typed code falls back to it. The payment tab does not fetch with
    // it (it fetches on the parent cart), so it must not be assigned to the payment tab's restaurant id below.
    const firstChildRestaurantId = isEmpty(childCarts) ? "" : getMROChildCartRestaurantId(childCarts[0]);
    const entryOrFirstRestaurantId = String(
        (isEmpty(entryRestaurantId) ? firstChildRestaurantId : entryRestaurantId) ?? "",
    );

    const buildScope = (subpage: TabbedSubpage): CouponListingScope => {
        const isPaymentTab = subpage === CouponPageType.PAYMENT_COUPON_LISTING;
        let cartResponse: ListingCartResponse = parentCartResponse;
        let cartTotal = parentCartResponse?.data?.cart_total_shown_to_coupon || 0;
        let restaurantId = "";
        let childCartCount: number | undefined;

        if (!isMROCart) {
            // single cart: the one restaurant of the cart, on both tabs
            restaurantId = getRestaurantId(parentCartResponse as ReviewedCart);
        } else {
            // MRO: payment tab -> parent cart (no restaurant); restaurant tab -> the entry/first child cart
            const fetchTarget = getMROCouponListingFetchTarget(
                parentCart,
                subpage,
                isPaymentTab ? "" : entryOrFirstRestaurantId,
            );
            cartTotal = fetchTarget.cartTotal;
            childCartCount = fetchTarget.childCartCount;
            if (!isEmpty(fetchTarget.restaurantId)) {
                restaurantId = fetchTarget.restaurantId;
                cartResponse = wrapMROChildCartAsReviewCartDataObject(fetchTarget.childCart);
            }
        }

        // a restaurant tab with no restaurant should not happen; the scope falls back to the parent cart, so log it
        if (!isPaymentTab && !isEmpty(parentCartResponse) && isEmpty(restaurantId)) {
            recordNREventInstrumentLinking({
                type: "coupon_listing_rxid_missing",
                subpage,
                isMROCart: String(isMROCart),
                childCartCount,
            });
        }

        // scopedRxId is the tab's own restaurant id, or none when the tab has no restaurant (MRO payment tab).
        const scopedRxId = isEmpty(restaurantId) ? undefined : restaurantId;
        // typedApplyRxId is scopedRxId when there is one. Otherwise, on MRO only, fall back to the entry/first
        // restaurant so a typed code can still be applied from the payment tab. Single carts never need a fallback.
        const typedApplyRxId =
            scopedRxId ?? (isMROCart && !isEmpty(entryOrFirstRestaurantId) ? entryOrFirstRestaurantId : undefined);

        // an MRO apply needs some restaurant id (typed codes fall back to the entry or first child), so none is a bug
        if (isMROCart && !isEmpty(parentCartResponse) && isEmpty(typedApplyRxId)) {
            recordNREventInstrumentLinking({
                type: "coupon_listing_apply_rxid_missing",
                subpage,
                childCartCount,
            });
        }

        return {
            cartResponse,
            cartTotal,
            restaurantId,
            childCartCount,
            rxIds: { scopedRxId, typedApplyRxId },
        };
    };

    return {
        [CouponPageType.RESTAURANT_COUPON_LISTING]: buildScope(CouponPageType.RESTAURANT_COUPON_LISTING),
        [CouponPageType.PAYMENT_COUPON_LISTING]: buildScope(CouponPageType.PAYMENT_COUPON_LISTING),
    };
};

/**
 * Works out, once per cart change, which cart, restaurant ids and handler ids each tab uses. Consumers read the
 * result by key and never re-derive it. Does nothing when `isEnabled` is false (non-tabbed listing).
 */
export const useCouponListingScope = (
    parentCartResponse: ListingCartResponse,
    isMROCart: boolean,
    isEnabled = true,
): CouponListingScopes => {
    const { checkoutState } = useContext(CheckoutContext);
    // Set when the listing is opened from a restaurant's savings corner; empty from the payment one.
    // Read once when the ref is created, so it stays put if the route payload changes when coming back to the listing.
    const entryRestaurantIdRef = useRef(
        (checkoutState.payload as CouponListingActionPayload | undefined)?.mroCouponListingRestaurantId,
    );

    return useMemo(
        () => (isEnabled ? buildListingScopes(parentCartResponse, isMROCart, entryRestaurantIdRef.current) : noScopes),
        [isEnabled, parentCartResponse, isMROCart],
    );
};

/**
 * Scope of the single (non-tabbed) listing: the one cart and restaurant ids it works on, shaped like a tab's scope so
 * `useCouponState` reads both the same way.
 * - MRO opened from a restaurant's savings corner: that restaurant's child cart, and its id for every handler call.
 * - Otherwise (single cart, or MRO with no restaurant passed): the parent cart, and no ids, as before tabs existed.
 */
export const useSingleListingScope = (
    parentCartResponse: ListingCartResponse,
    isMROCart: boolean,
    isEnabled = true,
): CouponListingScope => {
    const { checkoutState } = useContext(CheckoutContext);
    // Read once, so the restaurant is not lost when the route payload resets on back click from the listing.
    const entryRestaurantIdRef = useRef<string | number | undefined>(
        (checkoutState.payload as CouponListingActionPayload | undefined)?.mroCouponListingRestaurantId || undefined,
    );

    return useMemo(() => {
        if (!isEnabled) return noScope;
        const entryRestaurantId = entryRestaurantIdRef.current;
        const hasEntryRestaurant = isMROCart && !isEmpty(entryRestaurantId);

        let cartResponse = parentCartResponse;
        if (hasEntryRestaurant) {
            const childCart = getMROChildCartByRestaurantId(parentCartResponse as MROReviewedCart, entryRestaurantId);
            // not treating this as an error, just logging the event
            // as coupon listing breaking the entire cart journey is not a valid handling
            if (isEmpty(childCart)) {
                logMROEventsIntoNR({
                    type: "mro_coupon_listing_rxid_mismatch",
                    restaurantId: String(entryRestaurantId),
                });
            }
            cartResponse = { data: childCart } as ReviewedCart;
        }

        const cartTotal = cartResponse?.data?.cart_total_shown_to_coupon || 0;
        if (hasEntryRestaurant && !isEmpty(cartResponse)) {
            const rxId = String(entryRestaurantId || "");
            return {
                cartResponse,
                cartTotal,
                restaurantId: rxId,
                childCartCount: getMROChildCarts(parentCartResponse as MROReviewedCart).length || undefined,
                rxIds: { scopedRxId: rxId, typedApplyRxId: rxId },
            };
        }
        return {
            cartResponse,
            cartTotal,
            restaurantId: cartResponse ? getRestaurantId(cartResponse as ReviewedCart) : "",
            childCartCount: undefined,
            rxIds: {},
        };
    }, [isEnabled, parentCartResponse, isMROCart]);
};
