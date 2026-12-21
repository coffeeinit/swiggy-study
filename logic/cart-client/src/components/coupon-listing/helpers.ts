import { CouponPageType } from "@swiggy-private/checkout-core";
import { CouponListingPLWidgetTypes } from "@swiggy-private/cart-types";
import { ICouponCard } from "@swiggy-private/core-ui";
import { CouponListingApplyAnalyticsInput, SyncApplyCouponCartParams } from "@cart-client/interfaces/Coupon";

const PAYMENT_TAB_ANALYTICS_FALLBACK = "payment";

type ListingCard = { card?: { card?: unknown } };
type ListingWidget = { "@type"?: string };

/** Coupon sections in the list the user is looking at, in render order. */
export const getVisibleCouponGroups = (cards: ListingCard[] = []): ICouponCard[] =>
    cards
        .map((item) => item?.card?.card as ListingWidget | undefined)
        .filter((widget): widget is ICouponCard => widget?.["@type"] === CouponListingPLWidgetTypes.COUPON_CARD);

/** 1-based "index/total" for each visible coupon, keyed by id, then title. */
export const getCouponListingPositions = (groups: ICouponCard[]): Record<string, string> => {
    const coupons = groups.flatMap((group) => group.coupons ?? []);
    const total = coupons.length;
    return coupons.reduce<Record<string, string>>((positions, coupon, index) => {
        const key = coupon.id || coupon.title;
        if (key) {
            positions[key] = `${index + 1}/${total}`;
        }
        return positions;
    }, {});
};

/**
 * Tab written on impression-coupon-offers.
 * Restaurant listing uses "restaurant". A payment listing uses the selected slicer ids joined with ",".
 */
export const getCouponImpressionTab = ({
    isGiftingCouponListing,
    isTabbedCouponListing,
    isPaymentTab,
    selectedPaymentMethodTabIds,
    isPaymentCouponListingPage,
}: {
    isGiftingCouponListing: boolean;
    isTabbedCouponListing: boolean;
    isPaymentTab: boolean;
    selectedPaymentMethodTabIds: string[];
    isPaymentCouponListingPage: boolean;
}): string | undefined => {
    if (isGiftingCouponListing) return undefined;
    if (isTabbedCouponListing) {
        if (!isPaymentTab) return "restaurant";
        return selectedPaymentMethodTabIds.length > 0
            ? selectedPaymentMethodTabIds.join(",")
            : PAYMENT_TAB_ANALYTICS_FALLBACK;
    }
    return isPaymentCouponListingPage ? undefined : "restaurant";
};

/** Active sub-tab label for coupon offers analytics (payment slicers joined, or restaurant name). */
export const getCouponListingOfferTab = ({
    enabled,
    activeTab,
    selectedSubTabIds,
    restaurantName,
}: {
    enabled: boolean;
    activeTab: CouponPageType;
    selectedSubTabIds: string[];
    restaurantName?: string;
}): string | undefined => {
    if (!enabled) {
        return undefined;
    }
    if (activeTab === CouponPageType.PAYMENT_COUPON_LISTING) {
        return selectedSubTabIds.length > 0 ? selectedSubTabIds.join(",") : PAYMENT_TAB_ANALYTICS_FALLBACK;
    }
    return restaurantName;
};

/** Section and tab sent with listing apply / link-complete. Typed MRO codes omit section (no card group). */
export const buildCouponListingApplyAnalyticsFields = ({
    couponListingSection,
    couponListingTab,
    isTypedCouponCode,
    isMROCart,
}: CouponListingApplyAnalyticsInput): Pick<SyncApplyCouponCartParams, "couponListingSection" | "couponListingTab"> => {
    const hasSection = Boolean(couponListingSection) && !(isTypedCouponCode && isMROCart);
    return {
        ...(hasSection ? { couponListingSection } : {}),
        ...(couponListingTab ? { couponListingTab } : {}),
    };
};
