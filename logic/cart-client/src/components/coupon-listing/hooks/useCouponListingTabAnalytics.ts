import { useCallback, useContext } from "react";

import { AnalyticsContext, CouponPageType } from "@swiggy-private/checkout-core";
import { getCouponType } from "@cart-client/analytics/helper";
import { clickCouponSubTabEvent, clickCouponTabEvent } from "@cart-client/analytics/events/CouponListing";

export const couponTabName = (tab: CouponPageType): string =>
    getCouponType(tab === CouponPageType.PAYMENT_COUPON_LISTING);

/** Click analytics only; tab/sub-tab impressions fire from the tabbed listing layout. */
export const useCouponListingTabAnalytics = () => {
    const { clickEvent } = useContext(AnalyticsContext);

    const onTabClick = useCallback(
        (tab: CouponPageType) => {
            clickCouponTabEvent(clickEvent, couponTabName(tab));
        },
        [clickEvent],
    );

    const onSubTabClick = useCallback(
        (couponTab: CouponPageType, subTabId: string) => {
            clickCouponSubTabEvent(clickEvent, couponTabName(couponTab), subTabId);
        },
        [clickEvent],
    );

    return { onTabClick, onSubTabClick };
};