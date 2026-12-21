// deps
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isEmpty } from "@swiggy-private/js-utils";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";
import {
    getCouponAutoAppliedFlag,
    getCouponSuccessCard,
    getSessionId,
    getTradeDiscountRewardAmount,
    getTradeDiscountSuccessCard,
    isDealRushActive,
    isDeliveryOfferActive,
    isExpiryCashbackActive,
    isGenericDelightPopupActive,
    isInstantCouponActive,
    isPocketHeroCashbackActive,
} from "@cart-client/helpers/Cart";
import { isGiftingCartSource } from "@cart-client/helpers/GiftingCart";
import { DELIGHT_POPUP_IMPRESSION_FLAG, DEAL_RUSH_POPUP_IMPRESSION_FLAG } from "@cart-client/constants/index";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import {
    TDSuccessCardType,
    MROChildCart,
    RewardCashBurnTDSuccessCardTypes,
} from "@swiggy-private/cart-types";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { CartOverlaysContext, useSessionStorage } from "@swiggy-private/checkout-core";
import { LocalStorage } from "@swiggy-private/core-ui";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";
import { hasPopupImpressionForCurrentSession } from "./helpers/AutoApplyCallout";
import { useAutoApplyCalloutDealPopups } from "./useAutoApplyCalloutDealPopups";
import { useAutoApplyCalloutOverlays } from "./useAutoApplyCalloutOverlays";

const useAutoApplyCallout = (cartResponse: ReviewedCart | MROReviewedCart | null, toggleCouponModal: VoidFunction) => {
    const [showDelightPopup, setShowDelightPopup] = useState(false);
    const [delightPopupImpression, setDelightPopupImpression] = useSessionStorage(DELIGHT_POPUP_IMPRESSION_FLAG, false);

    const { data: cartFlowData } = useContext(CartFlowContext);
    const isGiftingCart = isGiftingCartSource(cartFlowData?.cartSource);
    const isMROCart = isMROFlow(cartFlowData?.cartSource);

    let couponSuccessData = getCouponSuccessCard(cartResponse);
    let isCouponAutoApplied = getCouponAutoAppliedFlag(cartResponse);
    // for MRO the coupon success data will be present in each child cart
    // we need to check if any child cart has coupon success data and pick the first one
    [couponSuccessData, isCouponAutoApplied] = useMemo(() => {
        if (isMROCart) {
            // check if any child cart has coupon success data
            const childCarts: MROChildCart[] = (cartResponse as MROReviewedCart)?.data?.child_carts || [];
            const validCouponSuccessCard = childCarts.findIndex((child: MROChildCart) => {
                return !isEmpty(child?.coupon_details?.coupon_success_card);
            });
            const validIsCouponAutoApplied = childCarts.findIndex((child: MROChildCart) => {
                return child.coupon_details?.is_coupon_auto_applied === true;
            });
            if (validCouponSuccessCard !== -1 && validIsCouponAutoApplied === validCouponSuccessCard) {
                return [
                    childCarts[validCouponSuccessCard]?.coupon_details?.coupon_success_card,
                    childCarts[validIsCouponAutoApplied]?.coupon_details?.is_coupon_auto_applied === true,
                ];
            }
        }
        return [couponSuccessData, isCouponAutoApplied];
    }, [cartResponse, couponSuccessData, isCouponAutoApplied, isMROCart]);

    // for MRO the trade dicount comms will be passed on parent level no changes needed here
    const tradeDiscountSuccessInfo = getTradeDiscountSuccessCard(cartResponse);
    const tradeDiscountRewardAmount = getTradeDiscountRewardAmount(cartResponse);

    // Free Cash opt-in popup is not frequency capped, it shows on every apply
    const isFreeCashOptInPopup =
        tradeDiscountSuccessInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_OPT_IN_REWARD_OFFER;
    const rewardCashBurnCardType = tradeDiscountSuccessInfo?.td_success_card_type;
    const isRewardCashBurnCard =
        !!rewardCashBurnCardType && RewardCashBurnTDSuccessCardTypes.includes(rewardCashBurnCardType);

    const { enabledOverlayId, onCloseOverlay } = useContext(CartOverlaysContext);

    const { togglingDelightPopup } = useContext(UpdateCartContext);

    const handleShowDelightPopup = useCallback(() => {
        setShowDelightPopup(true);
        togglingDelightPopup();
    }, [togglingDelightPopup]);

    const handleCloseDelightPopup = useCallback(() => {
        setShowDelightPopup(false);
        togglingDelightPopup();
        onCloseOverlay();
    }, [togglingDelightPopup, onCloseOverlay]);

    const { isLootDealPopup, isPartyDealPopup } = useAutoApplyCalloutDealPopups({
        tradeDiscountSuccessInfo,
        cartResponse,
        handleShowDelightPopup,
    });
    const isDealPopup = isLootDealPopup || isPartyDealPopup;

    // Registers every auto-applied popup (instant coupon, PocketHero-style, gifting, Free Cash opt-in, Deal Rush)
    // into the overlay queue; Loot/Party deals register themselves in useAutoApplyCalloutDealPopups
    useAutoApplyCalloutOverlays({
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
    });

    useEffect(() => {
        const isGenericDelightActive = isGenericDelightPopupActive(enabledOverlayId);

        // Deal carts can still carry an auto-applied coupon — it must open even when a deal popup
        // is registered. The delight branches below are skipped; deals handle their own popups.
        if (!isDealPopup) {
            if (
                !delightPopupImpression &&
                (isPocketHeroCashbackActive(enabledOverlayId) ||
                    isDeliveryOfferActive(enabledOverlayId) ||
                    isExpiryCashbackActive(enabledOverlayId) ||
                    isGenericDelightActive)
            ) {
                setDelightPopupImpression(true);
                handleShowDelightPopup();
            }

            // Deal Rush uses localStorage with session id for frequency capping
            const currentSessionId = getSessionId();
            const dealRushImpressionShown = hasPopupImpressionForCurrentSession(DEAL_RUSH_POPUP_IMPRESSION_FLAG);
            if (!dealRushImpressionShown && isDealRushActive(enabledOverlayId)) {
                LocalStorage.setItem(DEAL_RUSH_POPUP_IMPRESSION_FLAG, currentSessionId);
                handleShowDelightPopup();
            }
        }

        if (!delightPopupImpression && isInstantCouponActive(enabledOverlayId)) {
            setDelightPopupImpression(true);
            toggleCouponModal();
        }
    }, [
        enabledOverlayId,
        handleShowDelightPopup,
        toggleCouponModal,
        setDelightPopupImpression,
        delightPopupImpression,
        isDealPopup,
    ]);

    return {
        showDelightPopup,
        couponSuccessData,
        isCouponAutoApplied,
        tradeDiscountSuccessInfo,
        handleShowDelightPopup,
        handleCloseDelightPopup,
    };
};

export default useAutoApplyCallout;
