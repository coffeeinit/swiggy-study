import { useCallback, useEffect, useMemo, useState } from "react";

import type { IPLWidgetControllerCards } from "@swiggy-private/dls-react-mxn/dist/WidgetController/PLWidgetController/type";

import { filterCouponListingCards, getPaymentMethodTabs, pruneSelectedTabIds } from "../helpers";

interface UsePaymentCouponListingParams {
    cards: IPLWidgetControllerCards[];
    isPaymentTabActive: boolean;
    isFetching: boolean;
}

/** Payment tab slicers: which are shown, which are selected, and the cards left after filtering at runtime. */
export const usePaymentCouponListing = ({ cards, isPaymentTabActive, isFetching }: UsePaymentCouponListingParams) => {
    const [selectedTabIds, setSelectedTabIds] = useState<string[]>([]);

    const paymentMethodTabs = useMemo(
        () => (isPaymentTabActive && !isFetching ? getPaymentMethodTabs(cards) : []),
        [isPaymentTabActive, isFetching, cards],
    );

    // Tabs are only trusted once the payment tab has its fresh response; while fetching they read as empty.
    const areTabsReady = isPaymentTabActive && !isFetching;

    // A refetch (apply/remove) can drop a selected group; prune it so the list is not filtered by a chip that is gone.
    const selectedPaymentMethodTabIds = useMemo(
        () => (areTabsReady ? pruneSelectedTabIds(selectedTabIds, paymentMethodTabs) : selectedTabIds),
        [areTabsReady, selectedTabIds, paymentMethodTabs],
    );

    useEffect(() => {
        if (selectedPaymentMethodTabIds !== selectedTabIds) {
            setSelectedTabIds(selectedPaymentMethodTabIds);
        }
    }, [selectedPaymentMethodTabIds, selectedTabIds]);

    const onPaymentMethodTabClick = useCallback((tabId: string) => {
        setSelectedTabIds((ids) => (ids.includes(tabId) ? ids.filter((id) => id !== tabId) : [...ids, tabId]));
    }, []);

    const visibleCards = useMemo(
        () => filterCouponListingCards(cards, isPaymentTabActive ? selectedPaymentMethodTabIds : []),
        [cards, isPaymentTabActive, selectedPaymentMethodTabIds],
    );

    return {
        paymentMethodTabs,
        selectedPaymentMethodTabIds,
        onPaymentMethodTabClick,
        visibleCards,
    };
};
