import { useCallback, useContext, useMemo, useRef, useState } from "react";

// context
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";

// types
import { CouponCardImpressionPayload, CouponLinkingSession } from "@swiggy-private/core-types";
import {
    LinkingResult,
    LinkStatus,
    OnLinkingComplete,
    PaymentOffersInstrumentLinkingRequest,
} from "@swiggy-private/payment-types";
import { ERROR_TEXT } from "@cart-client/constants/Coupon";

// helpers
import { PaymentOfferLinkingNRTypes, recordNREventInstrumentLinking } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";
import {
    buildPaymentOfferLinkPayload,
    findCouponLinkingInfo,
    isIncompleteLinkAndApplyCoupon,
} from "@cart-client/helpers/CouponListing";
import { buildCouponListingApplyAnalyticsFields } from "../helpers";

interface UseCouponPaymentOfferLinkingArgs {
    /** Restaurant id to apply the linked coupon with, decided by the caller (empty for a payment coupon: parent cart). */
    applyCouponRxId?: string;
    isPaymentCouponListingPage: React.MutableRefObject<boolean>;
    couponListingTab?: string;
    isMROCart: boolean;
}

export const useCouponPaymentOfferLinking = ({
    applyCouponRxId,
    isPaymentCouponListingPage,
    couponListingTab,
    isMROCart,
}: UseCouponPaymentOfferLinkingArgs) => {
    const { syncApplyCouponCart } = useContext(UpdateCartContext);
    const { coupons } = useContext(CouponListingContext);

    const [linkingSession, setLinkingSession] = useState<CouponLinkingSession | null>(null);
    const [linkingUnavailableMessage, setLinkingUnavailableMessage] = useState("");
    const linkingSessionRef = useRef<CouponLinkingSession | null>(null);
    const couponListingSectionRef = useRef<string | undefined>();
    const couponListingTabRef = useRef<string | undefined>();
    const activeLinkingRequestIdRef = useRef<string | undefined>();
    const onLinkingCompleteRef = useRef<OnLinkingComplete>();

    /** Drop an in-flight linking session so a later onLinkingComplete cannot apply its coupon. */
    const clearPendingLinkingRequest = useCallback(() => {
        activeLinkingRequestIdRef.current = undefined;
        linkingSessionRef.current = null;
        setLinkingSession(null);
    }, []);

    const handleLinkingComplete = useCallback(
        (_paymentCode: string, { linkStatus, payload }: LinkingResult) => {
            const completedRequestId = payload?.uniqueId != null ? String(payload.uniqueId) : undefined;
            const activeRequestId = activeLinkingRequestIdRef.current;

            if (
                isEmpty(completedRequestId) ||
                isEmpty(activeRequestId) ||
                completedRequestId !== String(activeRequestId)
            ) {
                recordNREventInstrumentLinking({
                    type: PaymentOfferLinkingNRTypes.STALE_SESSION,
                    completedRequestId,
                    activeRequestId,
                    linkStatus,
                });
                return;
            }

            const session = linkingSessionRef.current;
            const couponCode = session?.couponCode;
            const restaurantId = session?.restaurantId;
            const applicableStatusList = [LinkStatus.LINKED_COUPON_APPLICABLE, LinkStatus.NOT_LINKED_COUPON_APPLICABLE];

            clearPendingLinkingRequest();

            recordNREventInstrumentLinking({
                type: PaymentOfferLinkingNRTypes.LINKING_COMPLETE,
                couponCode,
                linkStatus,
            });

            if (!isEmpty(couponCode) && applicableStatusList.includes(linkStatus)) {
                syncApplyCouponCart({
                    couponCode,
                    isCouponListingFlow: true,
                    isPaymentCouponListingFlow: isPaymentCouponListingPage.current,
                    restaurantId: isPaymentCouponListingPage.current ? undefined : restaurantId,
                    ...buildCouponListingApplyAnalyticsFields({
                        couponListingSection: couponListingSectionRef.current,
                        couponListingTab: couponListingTabRef.current,
                        isTypedCouponCode: false,
                        isMROCart,
                    }),
                });
            } else {
                recordNREventInstrumentLinking({
                    type: PaymentOfferLinkingNRTypes.LINKING_FAILED,
                    couponCode,
                    linkStatus,
                });
            }
        },
        [clearPendingLinkingRequest, isMROCart, isPaymentCouponListingPage, syncApplyCouponCart],
    );
    onLinkingCompleteRef.current = handleLinkingComplete;

    const onLinkingComplete = useCallback<OnLinkingComplete>((paymentCode, result) => {
        onLinkingCompleteRef.current?.(paymentCode, result);
    }, []);

    const linkingRequest = useMemo((): PaymentOffersInstrumentLinkingRequest | undefined => {
        if (isEmpty(linkingSession) || isEmpty(linkingSession.linkingInfo) || isEmpty(linkingSession.couponCode)) {
            activeLinkingRequestIdRef.current = undefined;
            linkingSessionRef.current = null;
            // null session is the normal idle state (page load, after completion); log only broken sessions
            if (!isEmpty(linkingSession)) {
                recordNREventInstrumentLinking({
                    type: PaymentOfferLinkingNRTypes.LINKING_REQUEST_EMPTY,
                    linkingInfoEmpty: String(isEmpty(linkingSession.linkingInfo)),
                    couponCodeEmpty: String(isEmpty(linkingSession.couponCode)),
                });
            }
            return;
        }
        const request = buildPaymentOfferLinkPayload(linkingSession.couponCode, linkingSession.linkingInfo);
        activeLinkingRequestIdRef.current = request.uniqueId;
        linkingSessionRef.current = linkingSession;
        return request;
    }, [linkingSession]);

    const clearLinkingUnavailableMessage = useCallback(() => {
        setLinkingUnavailableMessage("");
    }, []);

    /**
     * LINK_AND_APPLY: link the instrument first, apply in onLinkingComplete. A tap on another
     * LINK_AND_APPLY coupon replaces the session; the SDK drops the stale one without a callback.
     */
    const tryHandleLinkAndApplyCouponTap = useCallback(
        (payload: CouponCardImpressionPayload): boolean => {
            const { couponCode = "" } = payload;
            // Linking is out of scope for a manually entered code (no offerId): it always applies directly.
            if (isEmpty(payload.offerId)) {
                return false;
            }
            const linkingInfo = findCouponLinkingInfo(coupons, payload);
            if (linkingInfo) {
                recordNREventInstrumentLinking({
                    type: PaymentOfferLinkingNRTypes.COMPUTED_LINKING_INFO,
                    couponCode,
                });
                setLinkingUnavailableMessage("");
                couponListingSectionRef.current = payload.type;
                couponListingTabRef.current = couponListingTab;
                setLinkingSession({
                    couponCode,
                    linkingInfo,
                    restaurantId: applyCouponRxId,
                });
                return true;
            }

            if (isIncompleteLinkAndApplyCoupon(coupons, payload)) {
                recordNREventInstrumentLinking({
                    type: PaymentOfferLinkingNRTypes.INCOMPLETE_LINK_AND_APPLY_COUPON,
                    couponCode,
                });
                setLinkingUnavailableMessage(ERROR_TEXT.DEFAULT);
                return true;
            }

            return false;
        },
        [applyCouponRxId, couponListingTab, coupons],
    );

    return {
        linkingRequest,
        onLinkingComplete,
        linkingUnavailableMessage,
        clearLinkingUnavailableMessage,
        clearPendingLinkingRequest,
        tryHandleLinkAndApplyCouponTap,
    };
};
