/* eslint-disable @typescript-eslint/naming-convention */
// deps
import { useContext, useCallback } from "react";

// internal-deps
import {
    RenderingDetails,
    SavingsLineItemData,
    SavingsRightSectionType,
    ReviewedCartApiResponse,
    ApplyCouponsWidgetInfo,
    GiftingApplyCouponWidgetInfo,
} from "@swiggy-private/cart-types";
import { AnalyticsContext, isNonEmptyString } from "@swiggy-private/checkout-core";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";

// hooks
import { useCartRendererXP } from "./useCartRendererXP";
import { useCouponSavingsActions } from "./useCouponSavingsActions";
import { usePaymentCouponFtue } from "./usePaymentCouponFtue";

// helpers
import {
    getFallbackCouponIcon,
    getPotentialSavingsText,
    isPaymentCouponUsecase,
    showCouponCodesListInGiftingCartSavingsCorner,
    getPotentialSavingsTextsForGiftingCart,
    getPotentialSavingsTextMROCart,
    getMROApplyRestaurantCouponText,
    isDirectPaymentCouponUsecase,
} from "@cart-client/helpers/Coupon";
import { getCartId, isPORV2Flow } from "@cart-client/helpers/Cart";
import { isEmpty } from "@swiggy-private/js-utils";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";

// constants
import { SAVINGS_LINE_ITEM_BOTTOM_SHEET_TYPE } from "@swiggy-private/cart-ui";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";

// analytics
import { impressionDualApplicationCapability } from "@cart-client/analytics/events/SavingsCorner";
import { useGiftingCouponCodeAnalytics } from "./useGiftingCouponCodeAnalytics";
import { APPLY_COUPON_TEXTS } from "@cart-client/constants/Coupon";

export interface IProps {
    couponSavingsRenderingDetails: RenderingDetails[];
}

export interface UseCouponButtonSavingsReturnType {
    getCouponButtonSavingsItem: (
        renderingItemData: RenderingDetails,
        applyCouponWidgetData: ReviewedCartApiResponse["apply_coupon_widget_info"],
    ) => SavingsLineItemData;
    showPaymentCouponFtueLottie: boolean;
    /** Puts the FTUE lottie (and its impression) on a payment coupon row built elsewhere, e.g. the 1-tap row. */
    applyPaymentCouponFtue: (item: SavingsLineItemData) => SavingsLineItemData;
}

export const useCouponButtonSavingsData = (
    applyPaymentCouponWidgetData: ApplyCouponsWidgetInfo["payment_coupon"],
    onSavingsLineItemLoad: (
        title?: string,
        subtitle?: string,
        isPaymentCouponWidget?: boolean,
        restaurantId?: string | number,
    ) => void,
): UseCouponButtonSavingsReturnType => {
    const { cartState } = useContext(CartContext);
    const { reviewedCart: cartResponse } = cartState;
    const { impressionEvent } = useContext(AnalyticsContext);
    const { data } = useContext(CartFlowContext);
    const isMROCart = isMROFlow(data?.cartSource);

    const { xpSelectiveCouponVariant, porFlowXP } = useCartRendererXP(cartResponse);
    const isPORRevamp = isPORV2Flow(porFlowXP);
    const { showLottie, lottieData, completeFtue } = usePaymentCouponFtue(applyPaymentCouponWidgetData, isPORRevamp);

    const { onApplyCouponSectionClick } = useCouponSavingsActions({
        applyPaymentCouponWidgetData,
    });

    const { handleImpressionForGiftingCouponCode } = useGiftingCouponCodeAnalytics();

    const onFtueCommsNudgeLoad = useCallback(() => {
        const cartId = !isEmpty(cartResponse) ? getCartId(cartResponse) : "";
        impressionDualApplicationCapability(impressionEvent, cartId);
    }, [cartResponse, impressionEvent]);

    const getCouponButtonSavingsItem = useCallback(
        (
            renderingItemData: RenderingDetails,
            // scoped per rendering detail (MRO: per restaurant), falls back to global upstream
            applyCouponWidgetData: ReviewedCartApiResponse["apply_coupon_widget_info"],
        ): SavingsLineItemData => {
            const isPaymentCouponWidget = isPaymentCouponUsecase(renderingItemData.type);

            let titleValue = renderingItemData.display_text;
            // MRO: backend sends RX-scoped display_text ("Apply Coupon on {RX}").
            // Fallback only when empty; omit savings because subtitle already shows them.
            if (isMROCart && isEmpty(titleValue) && !isPaymentCouponWidget) {
                titleValue = getMROApplyRestaurantCouponText(
                    cartResponse as MROReviewedCart,
                    applyCouponWidgetData,
                    true,
                );
            } else if (isPORRevamp && isEmpty(titleValue) && isPaymentCouponWidget) {
                titleValue = APPLY_COUPON_TEXTS.VIEW_ALL_PAYMENT_COUPONS;
            }
            const getPotentialSavingsTextHelper = isMROCart ? getPotentialSavingsTextMROCart : getPotentialSavingsText;
            let potentialSavingsText = getPotentialSavingsTextHelper(
                cartResponse,
                applyCouponWidgetData,
                xpSelectiveCouponVariant,
            );
            const potentialSavingsGiftingCartText = getPotentialSavingsTextsForGiftingCart(
                applyCouponWidgetData as GiftingApplyCouponWidgetInfo,
            );
            potentialSavingsText = isNonEmptyString(potentialSavingsGiftingCartText)
                ? potentialSavingsGiftingCartText
                : potentialSavingsText;

            const subtitle = isNonEmptyString(potentialSavingsText)
                ? {
                      value: potentialSavingsText,
                  }
                : undefined;

            // a direct-apply payment coupon already shows its code and savings, so it does not need the NEW tag
            const isDirectPaymentCoupon =
                isPaymentCouponWidget &&
                isDirectPaymentCouponUsecase(applyCouponWidgetData as ApplyCouponsWidgetInfo["payment_coupon"]);

            const title = {
                value: titleValue,
                showNewTag: isPaymentCouponWidget && isPORRevamp && !isDirectPaymentCoupon,
            };

            const rightSection = {
                type: SavingsRightSectionType.ICON,
            };

            let couponCodeList;
            if (showCouponCodesListInGiftingCartSavingsCorner(applyCouponWidgetData)) {
                couponCodeList = {
                    applied: false,
                    codes: (applyCouponWidgetData as GiftingApplyCouponWidgetInfo)?.coupon_codes,
                    impressionEventCallback: handleImpressionForGiftingCouponCode,
                };
            }

            const showFtueLottie = isPaymentCouponWidget && showLottie;

            return {
                icon: renderingItemData.icon || getFallbackCouponIcon(renderingItemData.type),
                title,
                subtitle,
                rightSection,
                onLineItemClick: () => onApplyCouponSectionClick({ isPaymentCouponWidget, applyCouponWidgetData }),
                onLoad: () => {
                    onSavingsLineItemLoad(
                        title.value,
                        subtitle?.value,
                        isPaymentCouponWidget,
                        applyCouponWidgetData?.mroChildCartRestaurantId,
                    );
                },
                // The payment coupon row has no footer comms strip; its first-time nudge is the overlay lottie below.
                footerType: isPaymentCouponWidget ? undefined : SAVINGS_LINE_ITEM_BOTTOM_SHEET_TYPE.FOOTER_COMMS,
                footerCommsStrip: isPaymentCouponWidget ? undefined : applyCouponWidgetData?.potential_coupon_info,
                couponCodeList,
                overlayLottie: showFtueLottie
                    ? {
                          animationData: lottieData,
                          onComplete: completeFtue,
                          onMount: onFtueCommsNudgeLoad,
                      }
                    : undefined,
            };
        },
        [
            isMROCart,
            cartResponse,
            onApplyCouponSectionClick,
            onFtueCommsNudgeLoad,
            onSavingsLineItemLoad,
            xpSelectiveCouponVariant,
            handleImpressionForGiftingCouponCode,
            showLottie,
            lottieData,
            completeFtue,
            isPORRevamp,
        ],
    );

    /**
     * Wraps a savings line item built for the direct-coupon (1-tap) payment case in the FTUE lottie wrapper.
     * While the FTUE is active it adds the lottie overlay on the same row and fires the FTUE nudge impression on load;
     * otherwise the item is returned unchanged.
     */
    const applyPaymentCouponFtue = useCallback(
        (item: SavingsLineItemData): SavingsLineItemData => {
            if (!showLottie) {
                return item;
            }
            return {
                ...item,
                overlayLottie: {
                    animationData: lottieData,
                    onComplete: completeFtue,
                    onMount: () => {
                        onFtueCommsNudgeLoad();
                        item.onLoad?.();
                    },
                },
            };
        },
        [showLottie, lottieData, completeFtue, onFtueCommsNudgeLoad],
    );

    return { getCouponButtonSavingsItem, showPaymentCouponFtueLottie: showLottie, applyPaymentCouponFtue };
};
