import React, { memo, ReactElement, useCallback, useEffect, useRef } from "react";
import { CouponListingShimmer } from "@swiggy-private/core-ui";

import type { CouponListingBodyProps } from "@cart-ui/interfaces/CouponListing";
import { PaymentMethodSlicers } from "../payment-method-slicers";

function CouponListingBody({
    isFetching,
    cardList,
    emptyState,
    paymentMethodTabs,
    selectedPaymentMethodTabIds,
    onPaymentMethodTabClick,
    onPaymentMethodSlicersImpression,
    onOffersListingImpression,
}: CouponListingBodyProps): ReactElement {
    const hasFiredOffersListingImpression = useRef(false);

    useEffect(() => {
        if (isFetching || !onOffersListingImpression || hasFiredOffersListingImpression.current) {
            return;
        }
        hasFiredOffersListingImpression.current = true;
        onOffersListingImpression();
    }, [isFetching, onOffersListingImpression]);

    const renderList = useCallback(() => {
        /* The parent passes `emptyState` only when the listing has no coupons, so it takes priority. */
        return emptyState || cardList;
    }, [cardList, emptyState]);

    if (isFetching) {
        return <CouponListingShimmer />;
    }

    return (
        <>
            <PaymentMethodSlicers
                tabs={paymentMethodTabs}
                selectedIds={selectedPaymentMethodTabIds}
                onSlicerClick={onPaymentMethodTabClick}
                onSlicersImpression={onPaymentMethodSlicersImpression}
            />
            {renderList()}
        </>
    );
}

export default memo(CouponListingBody);
