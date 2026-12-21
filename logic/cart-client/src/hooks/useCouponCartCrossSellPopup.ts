import { useCallback, useContext, useEffect, useRef, useState } from "react";

import { isEmpty } from "@swiggy-private/js-utils";
import { CouponModalIds, GlobalOverlayPriority, OverlayType } from "@swiggy-private/cart-types";
import {
    CartOverlaysContext,
    ProceedMode,
    SessionVisibility,
    useLocalStorageBasedFrequencyCapping,
} from "@swiggy-private/checkout-core";

import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import {
    ADS_CART_VOUCHER_CROSS_SELL_POPUP_FREQUENCY_KEY,
    getAdsCartVoucherOfferAppliedPopup,
    getCouponCartCrossSellContent,
    getManualRemoveFlag,
    isCouponCartCrossSellPopupActive,
    isCouponCartCrossSellRedeemed,
} from "@cart-client/helpers/CouponCartCrossSell";
import { ADS_CART_VOUCHER_CROSS_SELL_POPUP_FREQUENCY_ID } from "../constants";
/**
 * Unlock gratification popup — lowest overlay priority.
 *
 * Registers in the cart overlay queue when eligible; the popup becomes visible
 * when the overlay queue activates its id, and the session (sid) is stamped via
 * the frequency cap at that same moment. `ONLY_CHECK` on later renders/mounts
 * suppresses re-registration once this session was consumed.
 * Also skip when the user has manually removed this offer.
 */
export const useCouponCartCrossSellPopup = (cartResponse: ReviewedCart | MROReviewedCart | null) => {
    const [showPopup, setShowPopup] = useState(false);

    const registeredRef = useRef(false);

    const popupData = getAdsCartVoucherOfferAppliedPopup(cartResponse);
    const widgetContent = getCouponCartCrossSellContent(cartResponse?.data);
    const isRedeemed = isCouponCartCrossSellRedeemed(widgetContent);
    const isManuallyRemoved = getManualRemoveFlag(widgetContent?.offer_id);

    const FREQUENCY_CAP_PAYLOAD = {
        id: ADS_CART_VOUCHER_CROSS_SELL_POPUP_FREQUENCY_ID,
        key: ADS_CART_VOUCHER_CROSS_SELL_POPUP_FREQUENCY_KEY,
        sessionVisibility: SessionVisibility.ONCE_PER_SESSION,
        disableMaxFrequency: true,
    };

    const { shouldProceed } = useLocalStorageBasedFrequencyCapping(FREQUENCY_CAP_PAYLOAD);

    const isEligibleForPopup = isRedeemed && !isManuallyRemoved && !isEmpty(popupData);

    const { registerOverlays, enabledOverlayId, onCloseOverlay } = useContext(CartOverlaysContext);

    useEffect(() => {
        if (shouldProceed({ mode: ProceedMode.ONLY_CHECK }) && isEligibleForPopup && !registeredRef.current) {
            registeredRef.current = true;
            registerOverlays({
                overlayType: OverlayType.MODAL,
                id: CouponModalIds.ADS_CART_VOUCHER_CROSS_SELL,
                priority: GlobalOverlayPriority.ADS_CART_VOUCHER_CROSS_SELL,
            });
        }
    }, [shouldProceed, registerOverlays, isEligibleForPopup]);

    useEffect(() => {
        if (isCouponCartCrossSellPopupActive(enabledOverlayId) && !isEmpty(cartResponse)) {
            shouldProceed({ mode: ProceedMode.CHECK_AND_UPDATE });
            setShowPopup(true);
        }
    }, [enabledOverlayId, shouldProceed, cartResponse]);

    const closePopup = useCallback(() => {
        setShowPopup(false);
        onCloseOverlay();
        shouldProceed({ mode: ProceedMode.CHECK_AND_UPDATE });
    }, [onCloseOverlay, shouldProceed]);

    return {
        popupData,
        showPopup,
        closePopup,
        onAnimationEnd: closePopup,
    };
};
