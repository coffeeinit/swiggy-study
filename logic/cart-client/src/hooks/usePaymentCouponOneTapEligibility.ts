import { useCallback, useContext } from "react";

import {
    AnalyticsContext,
    CartOverlaysContext,
    GlobalHeaderState,
    recordCustomTrackingNREvent,
    SwgyHeaderKeysList,
} from "@swiggy-private/checkout-core";
import { ApplyCouponsWidgetInfo, CroutonIds, CroutonPriority } from "@swiggy-private/cart-types";

import { impressionCartToast } from "@cart-client/analytics/events/CartToast";
import { DISCOUNTING_TOAST_DURATION, POR_ONE_TAP_ELIGIBILITY_CHECK_NR_ACTION } from "@cart-client/constants/Coupon";
import {
    addPaymentCouponToOneTapBlocklist,
    checkPaymentCouponOneTapEligibility,
} from "@cart-client/helpers/PaymentCouponOneTap";

/**
 * Device check before a payment coupon 1-tap apply. When the instrument is not usable on the device, the coupon is
 * blocked from 1-tap for the session and a toast explains why. Resolves to whether the apply may go ahead.
 */
export const usePaymentCouponOneTapEligibility = (cartId?: string | number) => {
    const { impressionEvent } = useContext(AnalyticsContext);
    const { registerCrouton } = useContext(CartOverlaysContext);

    return useCallback(
        async (paymentCouponWidget: ApplyCouponsWidgetInfo["payment_coupon"], couponCode: string): Promise<boolean> => {
            const { eligible, ineligibleCroutonMessage } =
                await checkPaymentCouponOneTapEligibility(paymentCouponWidget);
            recordCustomTrackingNREvent({
                action: POR_ONE_TAP_ELIGIBILITY_CHECK_NR_ACTION,
                timestamp: Date.now(),
                sid: GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid),
                couponCode,
                cartId,
                eligible,
                paymentMethods: paymentCouponWidget?.instrument_info?.method,
                ineligibleMessage: eligible ? undefined : ineligibleCroutonMessage,
            });
            if (eligible) {
                return true;
            }

            addPaymentCouponToOneTapBlocklist(couponCode);
            registerCrouton({
                content: {
                    title: ineligibleCroutonMessage,
                    durationOfCrouton: DISCOUNTING_TOAST_DURATION,
                    impressionEvent: () => {
                        impressionCartToast(
                            JSON.stringify({ msg: ineligibleCroutonMessage }),
                            `${cartId}`,
                            impressionEvent,
                        );
                    },
                },
                id: CroutonIds.DISCOUNTING_TOAST,
                priority: CroutonPriority.PRIORITY_ORDER_THREE,
            });
            return false;
        },
        [cartId, impressionEvent, registerCrouton],
    );
};
