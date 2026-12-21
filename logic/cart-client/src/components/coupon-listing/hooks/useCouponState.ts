import { useState, useRef, useMemo, useEffect, useContext, useCallback } from "react";

// context
import { CartContext } from "@cart-client/contexts/CartContext";
import { CheckoutContext } from "@swiggy-private/checkout-core";
import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";

// types
import { CouponPageType, CouponListingActionPayload } from "@swiggy-private/checkout-core";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { GiftingCartApiResponse, IAppliedCouponCodes } from "@swiggy-private/cart-types";

// helpers
import { getCartId } from "@cart-client/helpers/Cart";
import { getPaymentOfferCoupons, getAppliedGiftingCoupons } from "@cart-client/helpers/CouponListing";
import { isEmpty } from "@swiggy-private/js-utils";
import { getAppliedRestaurantCouponCode } from "@swiggy-private/cart-ui";
import { getAppliedPaymentCouponCode } from "@swiggy-private/cart-ui";
import { isGiftingCartSource } from "@cart-client/helpers/GiftingCart";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";

// hooks
import { useCouponListingTabs } from "../tabbed-coupon-listing/hooks/useCouponListingTabs";
import { useSingleListingScope } from "../tabbed-coupon-listing/hooks/useCouponListingScope";

/**
 * State of the coupon listing. `isTabbedListing` turns on the tabbed (restaurant + payment) listing: its cart, cards and
 * fetching then come from `useCouponListingTabs`. Without it every value is exactly what the single listing had.
 */
export const useCouponState = (isTabbedListing = false) => {
    const { cartState } = useContext(CartContext);
    const { checkoutState } = useContext(CheckoutContext);
    const { couponListingType } = (checkoutState.payload as CouponListingActionPayload) || {};
    const { reviewedCart: parentCartResponse } = cartState;
    const { data: cartFlowData } = useContext(CartFlowContext);
    const isMROCart = isMROFlow(cartFlowData?.cartSource);

    const isPaymentCouponListingPage = useRef<boolean>(couponListingType === CouponPageType.PAYMENT_COUPON_LISTING);
    const paymentOffersRef = useRef<HTMLDivElement>(null);

    // Only what the tabbed listing adds; does nothing unless `isTabbedListing`.
    const tabs = useCouponListingTabs({
        isEnabled: isTabbedListing,
        parentCartResponse,
        isMROCart,
        isPaymentCouponListingPage,
    });
    const { currentTabScope, fetchCouponsForSubpage, activeCouponTab } = tabs;

    const singleListingScope = useSingleListingScope(parentCartResponse, isMROCart, !isTabbedListing);
    // Tabbed: the active tab's scope. Single listing: its own scope. Both already hold the final cart, ids and total.
    const {
        cartResponse: scopedCartResponse,
        cartTotal,
        restaurantId,
        childCartCount,
        rxIds,
    } = isTabbedListing ? currentTabScope : singleListingScope;
    const cartResponse = scopedCartResponse as typeof parentCartResponse;
    const cartId = getCartId(cartResponse as ReviewedCart);

    const [couponCode, setCouponCode] = useState<string>("");
    const [showCrouton, setShowCrouton] = useState(false);

    const { data } = useContext(CartFlowContext);
    const isGiftingCouponListing = isGiftingCartSource(data?.cartSource);

    const {
        cards: latestCards,
        fetchCoupons,
        isFetching,
        isApplyingCoupon,
        isRemovingCoupon,
        errorMessage,
        coupons,
        nextBestCoupon,
        resetCouponListingPage,
        tncCoupon,
        hasInitiallyFetched,
        applyCouponClashPopup,
        hasApplyCouponInitiated,
    } = useContext(CouponListingContext);
    const cards = isTabbedListing ? tabs.cards : latestCards;

    const paymentOfferCoupons = useMemo(() => !isEmpty(coupons) && getPaymentOfferCoupons(coupons), [coupons]);
    const hasPaymentOffersCoupon = !isEmpty(paymentOfferCoupons);
    const showBottomSheet = Boolean(isApplyingCoupon || errorMessage.trim() || isRemovingCoupon);

    const appliedGiftingCoupons: IAppliedCouponCodes[] | undefined = useMemo(() => {
        return getAppliedGiftingCoupons(cartResponse?.data as GiftingCartApiResponse);
    }, [cartResponse?.data]);

    const singleListingIsEmpty = useMemo(() => {
        return !isFetching && hasInitiallyFetched && isEmpty(coupons);
    }, [coupons, isFetching, hasInitiallyFetched]);
    const isCouponListingEmpty = isTabbedListing ? tabs.isCouponListingEmpty : singleListingIsEmpty;

    const reloadCouponListing = useCallback(() => {
        setCouponCode("");
        resetCouponListingPage();

        if (isTabbedListing) {
            fetchCouponsForSubpage(activeCouponTab);
            return;
        }

        const appliedCouponCode = isPaymentCouponListingPage.current
            ? getAppliedPaymentCouponCode(cartResponse?.data)
            : getAppliedRestaurantCouponCode(cartResponse?.data);

        fetchCoupons({
            restaurantId,
            cartValue: cartTotal,
            couponCode: appliedCouponCode,
            appliedCouponCodes: appliedGiftingCoupons,
            subpage: couponListingType,
            childCartCount,
        });
    }, [
        resetCouponListingPage,
        isTabbedListing,
        fetchCouponsForSubpage,
        activeCouponTab,
        cartResponse?.data,
        fetchCoupons,
        restaurantId,
        cartTotal,
        appliedGiftingCoupons,
        couponListingType,
        childCartCount,
    ]);

    useEffect(() => {
        setShowCrouton(hasPaymentOffersCoupon);
    }, [hasPaymentOffersCoupon]);

    return {
        cartResponse,
        cartTotal,
        restaurantId,
        cartId,
        couponCode,
        setCouponCode,
        showCrouton,
        setShowCrouton,
        isPaymentCouponListingPage,
        paymentOffersRef,
        fetchCoupons,
        isFetching,
        isApplyingCoupon,
        isRemovingCoupon,
        errorMessage,
        coupons,
        nextBestCoupon,
        reloadCouponListing,
        tncCoupon,
        paymentOfferCoupons,
        showBottomSheet,
        isCouponListingEmpty,
        isGiftingCouponListing,
        cards,
        appliedGiftingCoupons,
        childCartCount,
        applyCouponClashPopup,
        hasApplyCouponInitiated,
        // tabbed listing only; the single listing never reads these
        rxIds,
        activeCouponTab,
        onCouponTabChange: tabs.onCouponTabChange,
        offerTab: tabs.offerTab,
        paymentMethodTabs: tabs.paymentMethodTabs,
        selectedPaymentMethodTabIds: tabs.selectedPaymentMethodTabIds,
        onPaymentMethodTabClick: tabs.onPaymentMethodTabClick,
        visibleCards: tabs.visibleCards,
    };
};
