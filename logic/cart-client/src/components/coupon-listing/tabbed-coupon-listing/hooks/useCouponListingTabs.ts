import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { CouponPageType } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";
import { isValidNumber } from "@swiggy-private/core-ui";
import { getAppliedPaymentCouponCode, getAppliedRestaurantCouponCode } from "@swiggy-private/cart-ui";
import type { IPLWidgetControllerCards } from "@swiggy-private/dls-react-mxn/dist/WidgetController/PLWidgetController/type";

import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";
import { hasCouponSections } from "../helpers";
import { TabbedSubpage, useCouponListingScope } from "./useCouponListingScope";
import { usePaymentCouponListing } from "./usePaymentCouponListing";
import { useCouponListingTabAnalytics } from "../../hooks/useCouponListingTabAnalytics";
import { getCouponListingOfferTab } from "../../helpers";
import { getRestaurantName } from "@cart-client/helpers/Cart";
import type { ReviewedCart } from "@cart-client/interfaces/Cart";

type ParentCartResponse = Parameters<typeof useCouponListingScope>[0];

interface UseCouponListingTabsParams {
    /** Off for the non-tabbed listing: the hook then does nothing and `useCouponState` keeps its own values. */
    isEnabled: boolean;
    parentCartResponse: ParentCartResponse;
    isMROCart: boolean;
    /** Owned by `useCouponState`; kept in sync with the active tab here because handlers read `.current` at call time. */
    isPaymentCouponListingPage: React.MutableRefObject<boolean>;
}

/**
 * Only what the tabbed (restaurant + payment) listing adds on top of `useCouponState`: the cart scope per tab,
 * the active tab, the cards bucketed per tab, and the payment slicers.
 */
export const useCouponListingTabs = ({
    isEnabled,
    parentCartResponse,
    isMROCart,
    isPaymentCouponListingPage,
}: UseCouponListingTabsParams) => {
    const {
        cards: latestCards,
        cardsSubpage,
        fetchCoupons,
        isFetching,
        hasInitiallyFetched,
    } = useContext(CouponListingContext);

    const scopes = useCouponListingScope(parentCartResponse, isMROCart, isEnabled);

    const [activeCouponTab, setActiveCouponTab] = useState<TabbedSubpage>(
        isPaymentCouponListingPage.current
            ? CouponPageType.PAYMENT_COUPON_LISTING
            : CouponPageType.RESTAURANT_COUPON_LISTING,
    );
    const currentTabScope = useMemo(() => scopes[activeCouponTab], [scopes, activeCouponTab]);

    // Per-tab data: the provider keeps only the latest response, so bucket it by the sub_page it was fetched for.
    // Cards already in the provider when the page mounts belong to a previous visit and are ignored under tabs.
    const cardsOnMountRef = useRef(latestCards);
    const [cardsByTab, setCardsByTab] = useState<Partial<Record<CouponPageType, IPLWidgetControllerCards[]>>>({});

    useEffect(() => {
        if (!isEnabled || !cardsSubpage || latestCards === cardsOnMountRef.current) {
            return;
        }
        setCardsByTab((prev) => (prev[cardsSubpage] === latestCards ? prev : { ...prev, [cardsSubpage]: latestCards }));
    }, [isEnabled, cardsSubpage, latestCards]);

    const cards = useMemo(() => {
        if (cardsSubpage === activeCouponTab && latestCards !== cardsOnMountRef.current) {
            return latestCards;
        }
        return cardsByTab[activeCouponTab] ?? [];
    }, [activeCouponTab, cardsByTab, cardsSubpage, latestCards]);

    const isCouponListingEmpty = useMemo(() => {
        if (isFetching || !hasInitiallyFetched) {
            return false;
        }
        return !hasCouponSections(cards);
    }, [cards, isFetching, hasInitiallyFetched]);

    // Validates before the fetch API caller runs. Only the payment tab can fetch without a restaurant id.
    const canFetchSubpage = useCallback(
        (subpage: TabbedSubpage) => {
            const { cartTotal, restaurantId } = scopes[subpage];
            return (
                isValidNumber(cartTotal) &&
                (subpage === CouponPageType.PAYMENT_COUPON_LISTING || !isEmpty(restaurantId))
            );
        },
        [scopes],
    );

    const fetchCouponsForSubpage = useCallback(
        (subpage: TabbedSubpage) => {
            if (!canFetchSubpage(subpage)) {
                return;
            }
            const { cartResponse, cartTotal, restaurantId, childCartCount } = scopes[subpage];
            // restaurant coupon from the child cart, payment coupon from the parent cart (the scope's cart per tab)
            const appliedCouponCode =
                subpage === CouponPageType.PAYMENT_COUPON_LISTING
                    ? getAppliedPaymentCouponCode(cartResponse?.data)
                    : getAppliedRestaurantCouponCode(cartResponse?.data);

            fetchCoupons({
                restaurantId,
                cartValue: cartTotal,
                couponCode: appliedCouponCode,
                subpage,
                childCartCount,
            });
        },
        [canFetchSubpage, scopes, fetchCoupons],
    );

    const isPaymentTabActive = activeCouponTab === CouponPageType.PAYMENT_COUPON_LISTING;
    const {
        paymentMethodTabs,
        selectedPaymentMethodTabIds,
        onPaymentMethodTabClick: togglePaymentMethodTab,
        visibleCards,
    } = usePaymentCouponListing({ cards, isPaymentTabActive, isFetching });

    const { onTabClick, onSubTabClick } = useCouponListingTabAnalytics();
    const offerTab = getCouponListingOfferTab({
        enabled: isEnabled,
        activeTab: activeCouponTab,
        selectedSubTabIds: selectedPaymentMethodTabIds,
        restaurantName:
            isEnabled && !isEmpty(currentTabScope.cartResponse)
                ? getRestaurantName(currentTabScope.cartResponse as ReviewedCart)
                : undefined,
    });

    const onCouponTabChange = useCallback(
        (tab: CouponPageType) => {
            if (tab !== CouponPageType.RESTAURANT_COUPON_LISTING && tab !== CouponPageType.PAYMENT_COUPON_LISTING) {
                return;
            }
            if (tab === activeCouponTab) return;
            onTabClick(tab);
            isPaymentCouponListingPage.current = tab === CouponPageType.PAYMENT_COUPON_LISTING;
            setActiveCouponTab(tab);
            fetchCouponsForSubpage(tab);
        },
        [activeCouponTab, fetchCouponsForSubpage, isPaymentCouponListingPage, onTabClick],
    );

    const onPaymentMethodTabClick = useCallback(
        (tabId: string) => {
            onSubTabClick(activeCouponTab, tabId);
            togglePaymentMethodTab(tabId);
        },
        [activeCouponTab, onSubTabClick, togglePaymentMethodTab],
    );

    // Initial fetch once the active tab's cart is ready.
    const hasTriggeredListingFetch = useRef(false);
    useEffect(() => {
        if (!isEnabled || hasTriggeredListingFetch.current || !canFetchSubpage(activeCouponTab)) {
            return;
        }
        hasTriggeredListingFetch.current = true;
        fetchCouponsForSubpage(activeCouponTab);
    }, [isEnabled, activeCouponTab, canFetchSubpage, fetchCouponsForSubpage]);

    return {
        currentTabScope,
        cards,
        isCouponListingEmpty,
        activeCouponTab,
        onCouponTabChange,
        offerTab,
        fetchCouponsForSubpage,
        paymentMethodTabs,
        selectedPaymentMethodTabIds,
        onPaymentMethodTabClick,
        visibleCards,
    };
};
