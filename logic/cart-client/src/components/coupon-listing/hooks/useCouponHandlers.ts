import { useCallback, useContext } from "react";

// context
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";

// types
import { COUPON_GROUP_TYPES } from "@swiggy-private/cart-types";
import { CouponCardImpressionPayload } from "@swiggy-private/core-types";
import { CouponInfo } from "@swiggy-private/core-ui";
import { CouponPageType } from "@swiggy-private/checkout-core";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { CouponAnalytics } from "../types";
import type { CouponHandlerRxIds } from "../tabbed-coupon-listing/hooks/useCouponListingScope";

// hooks
import { useCouponPaymentOfferLinking } from "./useCouponPaymentOfferLinking";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import { getRestaurantId } from "@cart-client/helpers/Cart";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";
import { getCouponType } from "@cart-client/analytics/helper";
import { buildCouponListingApplyAnalyticsFields } from "../helpers";

interface CouponHandlersProps {
    croutonTitle: string;
    couponListingType: CouponPageType;
    isPaymentCouponListingPage: React.MutableRefObject<boolean>;
    cartResponse: ReviewedCart | null;
    paymentOffersRef: React.RefObject<HTMLDivElement>;
    setShowCrouton: (show: boolean) => void;
    analytics: CouponAnalytics;
    /**
     * Final restaurant ids, decided by `useCouponState` (from the tab scope when tabbed). The handlers pick one per
     * API call and never derive it: `scopedRxId` for remove, a tapped apply and linking, `typedApplyRxId` for a typed code.
     */
    rxIds: CouponHandlerRxIds;
    /** Tabbed listing only: active payment slicer ids or restaurant name for analytics. */
    couponSubTab?: string;
}

export const useCouponHandlers = ({
    croutonTitle,
    couponListingType,
    isPaymentCouponListingPage,
    cartResponse,
    paymentOffersRef,
    setShowCrouton,
    analytics,
    rxIds,
    couponSubTab,
}: CouponHandlersProps) => {
    const { data: cartFlowData } = useContext(CartFlowContext);
    const isMROCart = isMROFlow(cartFlowData?.cartSource);
    const isPaymentListing = couponListingType === CouponPageType.PAYMENT_COUPON_LISTING;
    const { syncApplyCouponCart, handleCouponListingPageCouponRemove } = useContext(UpdateCartContext);
    const { setTncCoupon, clearErrorMessage, errorMessage } = useContext(CouponListingContext);
    const restaurantId = cartResponse ? getRestaurantId(cartResponse) : "";

    const {
        linkingRequest,
        onLinkingComplete,
        linkingUnavailableMessage,
        clearLinkingUnavailableMessage,
        clearPendingLinkingRequest,
        tryHandleLinkAndApplyCouponTap,
    } = useCouponPaymentOfferLinking({
        // the linking session applies the coupon after linking, as a tap would, so it uses the tapped-apply id
        applyCouponRxId: rxIds.scopedRxId,
        isPaymentCouponListingPage,
        couponListingTab: couponSubTab,
        isMROCart,
    });

    const applyCouponHandler = useCallback(
        (payload: CouponCardImpressionPayload) => {
            const { couponCode = "", offerId, isApplicable, type, timerPayload, couponType } = payload;
            if (offerId && isApplicable) {
                analytics.handleClickCouponOffers({
                    couponCode,
                    couponType: couponType || "",
                    offerId,
                    isApplicable,
                    timerPayload,
                    // the tab's restaurant, else the restaurant of the cart being shown (e.g. MRO payment tab)
                    storeId: rxIds.scopedRxId || restaurantId,
                });
            } else {
                // the restaurant id is only reported for MRO; single carts have nothing to attribute it to
                analytics.handleClickApplyCoupon(couponCode, isMROCart ? rxIds.scopedRxId : undefined);
            }

            if (type === COUPON_GROUP_TYPES.APPLIED_OFFERS) {
                analytics.handleClickRemoveCoupon(couponCode, couponType || "");
                // restaurant coupon: removed from that restaurant's child cart (MRO needs the id).
                // payment coupon: scopedRxId is empty, so it is removed from the parent cart.
                handleCouponListingPageCouponRemove({
                    subpage: couponListingType,
                    couponCode,
                    restaurantId: rxIds.scopedRxId,
                });
                return;
            }

            if (tryHandleLinkAndApplyCouponTap(payload)) {
                analytics.handleClickLinkApply?.(
                    couponCode,
                    couponType || getCouponType(isPaymentListing),
                    couponSubTab,
                );
                return;
            }

            clearLinkingUnavailableMessage();
            clearPendingLinkingRequest();
            const isTypedCouponCode = isEmpty(offerId);
            syncApplyCouponCart({
                couponCode,
                isCouponListingFlow: true,
                isPaymentCouponListingFlow: isPaymentCouponListingPage.current,
                // no offerId means the code was typed (use the typed id, which falls back to the entry/first
                // restaurant); a tapped card uses the tab's own id (empty for a payment coupon, parent cart)
                restaurantId: isTypedCouponCode ? rxIds.typedApplyRxId : rxIds.scopedRxId,
                ...buildCouponListingApplyAnalyticsFields({
                    couponListingSection: type,
                    couponListingTab: couponSubTab,
                    isTypedCouponCode,
                    isMROCart,
                }),
            });
        },
        [
            analytics,
            restaurantId,
            isMROCart,
            isPaymentListing,
            couponSubTab,
            rxIds,
            handleCouponListingPageCouponRemove,
            couponListingType,
            syncApplyCouponCart,
            isPaymentCouponListingPage,
            tryHandleLinkAndApplyCouponTap,
            clearLinkingUnavailableMessage,
            clearPendingLinkingRequest,
        ],
    );

    const closeTncCouponHalfcard = useCallback(() => {
        setTncCoupon?.(null);
    }, [setTncCoupon]);

    const closeBottomSheet = useCallback(() => {
        if (!isEmpty(errorMessage)) {
            analytics.handleClickHalfCardInvalidCoupon(errorMessage);
        }
        clearLinkingUnavailableMessage();
        clearErrorMessage();
    }, [clearErrorMessage, clearLinkingUnavailableMessage, errorMessage, analytics]);

    const showTncCouponHalfcard = useCallback(
        (coupon: CouponInfo) => {
            setTncCoupon?.(coupon);
        },
        [setTncCoupon],
    );

    const onViewEnter = useCallback(() => {
        setShowCrouton(false);
    }, [setShowCrouton]);

    const onCroutonOfferClick = useCallback(() => {
        analytics.handleClickOfferCrouton(croutonTitle, cartResponse);
        paymentOffersRef.current?.scrollIntoView({ behavior: "smooth" });
        setShowCrouton(false);
    }, [analytics, croutonTitle, cartResponse, paymentOffersRef, setShowCrouton]);

    return {
        applyCouponHandler,
        closeTncCouponHalfcard,
        closeBottomSheet,
        showTncCouponHalfcard,
        onViewEnter,
        onCroutonOfferClick,
        linkingRequest,
        onLinkingComplete,
        linkingUnavailableMessage,
    };
};