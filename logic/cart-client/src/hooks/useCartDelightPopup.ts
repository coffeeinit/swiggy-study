import { useCallback, useContext, useMemo } from "react";

import { isJioHotstarFlow, AnalyticsContext } from "@swiggy-private/checkout-core";
import { DelightPopupImpressionContextData, TradeDiscountSuccessCard } from "@swiggy-private/cart-types";

import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { getCartId } from "@cart-client/helpers/Cart";
import { mapAdsCartVoucherPopupToDelightData } from "@cart-client/helpers/CouponCartCrossSell";
import { useCouponCartCrossSellPopup } from "@cart-client/hooks/useCouponCartCrossSellPopup";
import { useCartRendererAnalytics } from "@cart-client/hooks/useCartRenderedAnalytics";
import {
    clickVoucherUnlockedPopupClose,
    clickVoucherUnlockedPopupCta,
    impressionVoucherUnlockedPopup,
} from "@cart-client/analytics/events/CouponCartCrossSell";

type DelightPopupImpressionHandler = (contextData?: DelightPopupImpressionContextData) => void;
type DelightPopupCloseClickHandler = (contextData?: DelightPopupImpressionContextData) => void;

/** Props spread onto a single shared DelightPopup instance. */
export interface CartDelightPopupProps {
    data: TradeDiscountSuccessCard;
    closeModal: VoidFunction;
    onImpressionDelightPopup: DelightPopupImpressionHandler;
    onClickCloseDelightPopup: DelightPopupCloseClickHandler;
    onClickCtaDelightPopup?: DelightPopupCloseClickHandler;
    isJioHotstarFlow?: boolean;
}

interface UseCartDelightPopupParams {
    cartResponse: ReviewedCart | MROReviewedCart | null;
    /** Auto-apply / trade-discount delight from `useAutoApplyCallout`. */
    showAutoApplyDelightPopup: boolean;
    tradeDiscountSuccessInfo?: TradeDiscountSuccessCard | null;
    handleCloseAutoApplyDelightPopup: VoidFunction;
}

/**
 * Picks a single DelightPopup payload for cart (BAU + MRO).
 * Coupon cross-sell unlock wins when active; else auto-apply / trade-discount delight.
 */
export const useCartDelightPopup = ({
    cartResponse,
    showAutoApplyDelightPopup,
    tradeDiscountSuccessInfo,
    handleCloseAutoApplyDelightPopup,
}: UseCartDelightPopupParams): { delightPopup: CartDelightPopupProps | null } => {
    const { impressionEvent, clickEvent } = useContext(AnalyticsContext);
    const { impressionDelightPopup, onClickCloseDelightPopup } = useCartRendererAnalytics(
        cartResponse as ReviewedCart | null,
    );

    const {
        popupData: couponCrossSellPopupData,
        showPopup: showCouponCrossSellPopup,
        closePopup: closeCouponCrossSellPopup,
    } = useCouponCartCrossSellPopup(cartResponse);

    const couponCrossSellDelightData = useMemo(
        () =>
            couponCrossSellPopupData
                ? mapAdsCartVoucherPopupToDelightData(couponCrossSellPopupData)
                : null,
        [couponCrossSellPopupData],
    );

    const couponCrossSellAnalyticsIds = useMemo(
        () => ({
            cartId: getCartId(cartResponse),
            originalCartId: String(cartResponse?.data?.originalCartId ?? ""),
            titleText: couponCrossSellPopupData?.title,
        }),
        [cartResponse, couponCrossSellPopupData?.title],
    );

    const onImpressionCouponCrossSellPopup = useCallback(() => {
        impressionVoucherUnlockedPopup(impressionEvent, couponCrossSellAnalyticsIds);
    }, [impressionEvent, couponCrossSellAnalyticsIds]);

    const onClickCouponCrossSellPopupCta = useCallback(() => {
        clickVoucherUnlockedPopupCta(clickEvent, couponCrossSellAnalyticsIds);
    }, [clickEvent, couponCrossSellAnalyticsIds]);

    const onClickCouponCrossSellPopupClose = useCallback(() => {
        clickVoucherUnlockedPopupClose(clickEvent);
    }, [clickEvent]);

    const delightPopup = useMemo((): CartDelightPopupProps | null => {
        if (showCouponCrossSellPopup && couponCrossSellDelightData) {
            return {
                data: couponCrossSellDelightData,
                closeModal: closeCouponCrossSellPopup,
                onImpressionDelightPopup: onImpressionCouponCrossSellPopup,
                onClickCloseDelightPopup: onClickCouponCrossSellPopupClose,
                onClickCtaDelightPopup: onClickCouponCrossSellPopupCta,
            };
        }

        if (showAutoApplyDelightPopup && tradeDiscountSuccessInfo) {
            return {
                data: tradeDiscountSuccessInfo,
                closeModal: handleCloseAutoApplyDelightPopup,
                onImpressionDelightPopup: impressionDelightPopup,
                onClickCloseDelightPopup,
                isJioHotstarFlow: isJioHotstarFlow(),
            };
        }

        return null;
    }, [
        showCouponCrossSellPopup,
        couponCrossSellDelightData,
        closeCouponCrossSellPopup,
        onImpressionCouponCrossSellPopup,
        onClickCouponCrossSellPopupClose,
        onClickCouponCrossSellPopupCta,
        showAutoApplyDelightPopup,
        tradeDiscountSuccessInfo,
        handleCloseAutoApplyDelightPopup,
        impressionDelightPopup,
        onClickCloseDelightPopup,
    ]);

    return { delightPopup };
};
