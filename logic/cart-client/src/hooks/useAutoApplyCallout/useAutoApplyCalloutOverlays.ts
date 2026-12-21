import { useContext, useEffect, useRef } from "react";
import { isEmpty } from "@swiggy-private/js-utils";
import { DEAL_RUSH_POPUP_IMPRESSION_FLAG, FREE_CASH_OPT_IN_POPUP_SHOWN_FLAG } from "@cart-client/constants/index";
import {
    CouponMessageCard,
    CouponModalIds,
    GenericTDSuccessCardType,
    GlobalOverlayPriority,
    OverlayType,
    TDSuccessCardType,
    TradeDiscountSuccessCard,
} from "@swiggy-private/cart-types";
import { CartOverlaysContext } from "@swiggy-private/checkout-core";
import { Storage, useIsomorphicLayoutEffect } from "@swiggy-private/core-ui";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import {
    getPocketHeroStyleOverlayId,
    hasPopupImpressionForCurrentSession,
    shouldRegisterOverlay,
} from "./helpers/AutoApplyCallout";

interface UseAutoApplyCalloutOverlaysProps {
    cartResponse: ReviewedCart | MROReviewedCart | null;
    couponSuccessData: CouponMessageCard | undefined;
    isCouponAutoApplied: boolean;
    tradeDiscountSuccessInfo: TradeDiscountSuccessCard | undefined;
    tradeDiscountRewardAmount: number | undefined;
    delightPopupImpression: boolean;
    isFreeCashOptInPopup: boolean;
    isRewardCashBurnCard: boolean;
    isDealPopup: boolean;
    isGiftingCart: boolean;
    handleShowDelightPopup: () => void;
    toggleCouponModal: VoidFunction;
}

// Registers every auto-applied popup into the overlay queue; the popup itself opens when its overlay is enabled
export const useAutoApplyCalloutOverlays = ({
    cartResponse,
    couponSuccessData,
    isCouponAutoApplied,
    tradeDiscountSuccessInfo,
    tradeDiscountRewardAmount,
    delightPopupImpression,
    isFreeCashOptInPopup,
    isRewardCashBurnCard,
    isDealPopup,
    isGiftingCart,
    handleShowDelightPopup,
    toggleCouponModal,
}: UseAutoApplyCalloutOverlaysProps) => {
    // refs for mounting and registering overlays
    const registerInstantCoupon = useRef(false);
    const registerPocketHeroCoupon = useRef(false);
    const registerGiftingCoupon = useRef(false);
    const registerDealRush = useRef(false);
    const registerGenericDelightRewardOffer = useRef(false);
    const registerFreeCashOptIn = useRef(false);
    const shownFreeCashOptIn = useRef(false);
    // The popup was already shown for this card (user left the cart and came back), so it must not open or queue again
    const skipFreeCashOptIn = useRef(false);

    const { registerOverlays } = useContext(CartOverlaysContext);

    // Free Cash opt-in opens before paint, in the same frame as the applied savings row, instead of
    // waiting for the overlay queue batch. It is still registered below so lower priority overlays wait.
    // The shown flag lives in sessionStorage because the cart unmounts on the coupon page and the refs reset.
    // A response without the card (after remove, or any later update) clears it, so the next apply shows the popup again.
    useIsomorphicLayoutEffect(() => {
        if (!isFreeCashOptInPopup) {
            shownFreeCashOptIn.current = false;
            skipFreeCashOptIn.current = false;
            if (cartResponse) {
                Storage.removeItem(FREE_CASH_OPT_IN_POPUP_SHOWN_FLAG);
            }
            return;
        }
        if (!shownFreeCashOptIn.current) {
            shownFreeCashOptIn.current = true;
            if (Storage.getItem<boolean>(FREE_CASH_OPT_IN_POPUP_SHOWN_FLAG, false)) {
                skipFreeCashOptIn.current = true;
                return;
            }
            Storage.setItem(FREE_CASH_OPT_IN_POPUP_SHOWN_FLAG, true);
            handleShowDelightPopup();
        }
    }, [isFreeCashOptInPopup, cartResponse, handleShowDelightPopup]);

    useEffect(() => {
        // Free Cash opt-in card is gone, the next apply may register the popup again
        if (!isFreeCashOptInPopup) {
            registerFreeCashOptIn.current = false;
        }

        // Auto Applied Instant-Coupon — registered even on deal carts, same as before deal popups existed
        if (!isEmpty(couponSuccessData) && isCouponAutoApplied && !registerInstantCoupon.current) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.INSTANT_COUPON,
                priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
            });
            registerInstantCoupon.current = true;
        }

        // Loot and Party deals have their own registration in useAutoApplyCalloutDealPopups,
        // and their card type would fail the shouldRegisterOverlay type checks below anyway
        if (isDealPopup) {
            return;
        }

        if (
            shouldRegisterOverlay(tradeDiscountSuccessInfo, delightPopupImpression, registerPocketHeroCoupon) &&
            // Auto Applied PocketHero Cashback / Delivery offer
            (tradeDiscountSuccessInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_POCKET_HERO ||
                tradeDiscountSuccessInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_DELIVERY ||
                // Auto Applied Expiring Cashback (FoodCash / DineCash burn uses the generic delight popup)
                // Free Cash opt-in also sends is_reward_offer, it has its own overlay registered below
                (!isEmpty(tradeDiscountRewardAmount) &&
                    tradeDiscountSuccessInfo?.is_reward_offer &&
                    !isRewardCashBurnCard &&
                    !isFreeCashOptInPopup))
        ) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: getPocketHeroStyleOverlayId(tradeDiscountSuccessInfo?.td_success_card_type),
                priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
            });
            registerPocketHeroCoupon.current = true;
        }

        if (
            // Other generic delight types (referral etc.) — sessionStorage capping
            shouldRegisterOverlay(
                tradeDiscountSuccessInfo,
                delightPopupImpression,
                registerGenericDelightRewardOffer,
                GenericTDSuccessCardType,
            )
        ) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.GENERIC_DELIGHT_POPUP,
                priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
            });
            registerGenericDelightRewardOffer.current = true;
        }

        // Free Cash opt-in — default delight layout, skips the session frequency capping
        if (isFreeCashOptInPopup && !skipFreeCashOptIn.current && !registerFreeCashOptIn.current) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.FREE_CASH_OPT_IN,
                priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
            });
            registerFreeCashOptIn.current = true;
        }

        // Auto Applied Deal Rush - uses session ID for frequency capping (once per backend session)
        const dealRushImpressionShown = hasPopupImpressionForCurrentSession(DEAL_RUSH_POPUP_IMPRESSION_FLAG);
        if (
            shouldRegisterOverlay(
                tradeDiscountSuccessInfo,
                dealRushImpressionShown,
                registerDealRush,
                TDSuccessCardType.OFFER_CARD_TYPE_DEAL_RUSH,
            )
        ) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.DEAL_RUSH,
                priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
            });
            registerDealRush.current = true;
        }
    }, [
        couponSuccessData,
        isCouponAutoApplied,
        tradeDiscountSuccessInfo,
        tradeDiscountRewardAmount,
        delightPopupImpression,
        isFreeCashOptInPopup,
        isRewardCashBurnCard,
        cartResponse,
        registerOverlays,
        toggleCouponModal,
        isDealPopup,
    ]);

    useEffect(() => {
        if (!isEmpty(couponSuccessData) && !registerGiftingCoupon.current && isGiftingCart) {
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.GIFTING_GRATIFICATION_POPUP,
                priority: GlobalOverlayPriority.GIFTING_GRATIFICATION_POPUP,
            });
            registerGiftingCoupon.current = true;
        }
    }, [couponSuccessData, registerOverlays, isGiftingCart]);
};
