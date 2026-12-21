import { useContext, useEffect, useRef } from "react";

// helpers
import { getRestaurantId, getSessionId } from "@cart-client/helpers/Cart";
import { ReviewedCart } from "@cart-client/interfaces/Cart";

// types & constants
import { LOOT_DEAL_POPUP_IMPRESSION_FLAG, PARTY_DEAL_POPUP_IMPRESSION_FLAG } from "@cart-client/constants/index";

import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import {
    CouponModalIds,
    GlobalOverlayPriority,
    OverlayType,
    TDSuccessCardType,
    TradeDiscountSuccessCard,
} from "@swiggy-private/cart-types";
import {
    CartOverlaysContext,
    ProceedMode,
    SessionVisibility,
    useLocalStorageBasedFrequencyCapping,
} from "@swiggy-private/checkout-core";
import { isGenericDelightPopupActive } from "@cart-client/helpers/Cart";
import { shouldRegisterOverlay } from "./helpers/AutoApplyCallout";

export const useAutoApplyCalloutDealPopups = ({
    tradeDiscountSuccessInfo,
    cartResponse,
    handleShowDelightPopup,
}: {
    tradeDiscountSuccessInfo: TradeDiscountSuccessCard | undefined;
    cartResponse: ReviewedCart | MROReviewedCart | null;
    handleShowDelightPopup: () => void;
}) => {
    const registerLootDeal = useRef(false);
    const registerPartyDeal = useRef(false);

    const { registerOverlays, enabledOverlayId, onCloseOverlayImmediate } = useContext(CartOverlaysContext);

    const isLootDealPopup =
        tradeDiscountSuccessInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_TOING_LOOT_DEAL;

    const isPartyDealPopup =
        tradeDiscountSuccessInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_PARTY_DEALS;

    const { shouldProceed: shouldShowLootDealPopup } = useLocalStorageBasedFrequencyCapping({
        key: LOOT_DEAL_POPUP_IMPRESSION_FLAG,
        id: getRestaurantId(cartResponse as ReviewedCart | null),
        sessionId: getSessionId(),
        sessionVisibility: SessionVisibility.ONCE_PER_SESSION,
        disableMaxFrequency: true,
    });

    const { shouldProceed: shouldShowPartyDealPopup } = useLocalStorageBasedFrequencyCapping({
        key: PARTY_DEAL_POPUP_IMPRESSION_FLAG,
        id: getRestaurantId(cartResponse as ReviewedCart | null),
        sessionId: getSessionId(),
        sessionVisibility: SessionVisibility.ONCE_PER_SESSION,
        disableMaxFrequency: true,
    });

    useEffect(() => {
        // Party deal — once per restaurant + sid (read-only check; impression is recorded when popup opens)
        if (isPartyDealPopup) {
            const canShowPartyDealPopup = shouldShowPartyDealPopup({ mode: ProceedMode.ONLY_CHECK });
            if (
                shouldRegisterOverlay(
                    tradeDiscountSuccessInfo,
                    !canShowPartyDealPopup,
                    registerPartyDeal,
                    TDSuccessCardType.OFFER_CARD_TYPE_PARTY_DEALS,
                )
            ) {
                registerOverlays({
                    overlayType: OverlayType.MODAL,
                    id: CouponModalIds.GENERIC_DELIGHT_POPUP,
                    priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
                });
                registerPartyDeal.current = true;
            }
        } else if (isLootDealPopup) {
            // Loot deal — once per restaurant + sid, same as Party deal
            const canShowLootDealPopup = shouldShowLootDealPopup({ mode: ProceedMode.ONLY_CHECK });
            if (
                shouldRegisterOverlay(
                    tradeDiscountSuccessInfo,
                    !canShowLootDealPopup,
                    registerLootDeal,
                    TDSuccessCardType.OFFER_CARD_TYPE_TOING_LOOT_DEAL,
                )
            ) {
                registerOverlays({
                    overlayType: OverlayType.MODAL,
                    id: CouponModalIds.GENERIC_DELIGHT_POPUP,
                    priority: GlobalOverlayPriority.AUTO_APPLIED_COUPON,
                });
                registerLootDeal.current = true;
            }
        }
    }, [
        isLootDealPopup,
        isPartyDealPopup,
        shouldShowLootDealPopup,
        shouldShowPartyDealPopup,
        tradeDiscountSuccessInfo,
        registerOverlays,
    ]);

    useEffect(() => {
        const isGenericDelightActive = isGenericDelightPopupActive(enabledOverlayId);

        // Party deal uses restaurant + sid frequency capping; skip shared sessionStorage flag
        if (isGenericDelightActive && isPartyDealPopup) {
            if (shouldShowPartyDealPopup()) {
                handleShowDelightPopup();
            } else {
                // Frequency check failed (e.g. storage write error) — release the overlay so queued
                // overlays are not blocked behind a popup that will never open
                onCloseOverlayImmediate();
            }
        } else if (isGenericDelightActive && isLootDealPopup) {
            if (shouldShowLootDealPopup()) {
                handleShowDelightPopup();
            } else {
                onCloseOverlayImmediate();
            }
        }
    }, [
        enabledOverlayId,
        handleShowDelightPopup,
        isLootDealPopup,
        shouldShowLootDealPopup,
        isPartyDealPopup,
        shouldShowPartyDealPopup,
        onCloseOverlayImmediate,
    ]);

    return { isLootDealPopup, isPartyDealPopup };
};
