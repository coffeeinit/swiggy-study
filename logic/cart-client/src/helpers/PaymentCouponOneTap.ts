import { ApplyCouponsWidgetInfo } from "@swiggy-private/cart-types";
import { Storage } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { isDirectPaymentCouponUsecase } from "@cart-client/helpers/Coupon";
import { PaymentCouponOneTapEligibilityResult } from "@cart-client/interfaces/PaymentCouponOneTap";
import { APPLY_COUPON_TEXTS, POR_ONE_TAP_BLOCKED_COUPONS_SESSION_KEY } from "@cart-client/constants/Coupon";

export const getOneTapBlockedCouponCodes = (): string[] => {
    const blocked = Storage.getItem<string[]>(POR_ONE_TAP_BLOCKED_COUPONS_SESSION_KEY, []);
    return Array.isArray(blocked) ? blocked : [];
};

export const isPaymentCouponBlockedForOneTapSession = (couponCode?: string): boolean =>
    !isEmpty(couponCode) && getOneTapBlockedCouponCodes().includes(String(couponCode));

const blocklistListeners = new Set<VoidFunction>();

/** Lets the savings corner re-render when a code is blocked from anywhere. */
export const subscribeToOneTapBlocklist = (listener: VoidFunction): VoidFunction => {
    blocklistListeners.add(listener);
    return () => blocklistListeners.delete(listener);
};

/** Stores the code in session storage, so it survives the savings corner unmounting, and notifies subscribers. */
export const addPaymentCouponToOneTapBlocklist = (couponCode: string): string[] => {
    const blocked = getOneTapBlockedCouponCodes();
    if (isEmpty(couponCode) || blocked.includes(couponCode)) {
        return blocked;
    }
    const updated = [...blocked, couponCode];
    Storage.setItem(POR_ONE_TAP_BLOCKED_COUPONS_SESSION_KEY, updated);
    blocklistListeners.forEach((listener) => listener());
    return updated;
};

/** The 1-tap row shows on the POR XP (isPORV2Flow), the backend sent savings + code, and the code is not blocked this session. */
export const isPaymentCouponOneTapRowEligible = (
    isNewPORFlow: boolean,
    paymentCouponWidget?: ApplyCouponsWidgetInfo["payment_coupon"],
    blockedCouponCodes: string[] = getOneTapBlockedCouponCodes(),
): boolean =>
    isNewPORFlow &&
    isDirectPaymentCouponUsecase(paymentCouponWidget) &&
    !blockedCouponCodes.includes(String(paymentCouponWidget?.coupon_code));

/**
 * Device check before a 1-tap apply. The coupon is eligible when any listed method is usable on the device.
 * Fails closed: a bridge error or timeout counts as ineligible.
 * A coupon that lists any instrument the device cannot verify (cards, wallets, BNPL) is always eligible.
 */
export const checkPaymentCouponOneTapEligibility = async (
    paymentCouponWidget?: ApplyCouponsWidgetInfo["payment_coupon"],
): Promise<PaymentCouponOneTapEligibilityResult> => {
    const instrumentInfo = paymentCouponWidget?.instrument_info;
    const methods = (instrumentInfo?.method ?? []).filter((code) => !isEmpty(code));
    if (isEmpty(methods)) {
        return { eligible: true };
    }

    const { getClientInstrumentEligibility } = await import(
        /* webpackChunkName: "payment_main" */ "@swiggy-private/payment-client"
    );
    const results = await Promise.all(
        methods.map((paymentCode) =>
            getClientInstrumentEligibility({ paymentCode, paymentIdentifiers: instrumentInfo?.identifiers }),
        ),
    );
    // A method the device cannot verify (card, wallet, BNPL...) is left to the backend, so it never blocks 1-tap.
    // Same rule as the linking flow, where an ineligible device-check code must not hide a later card or wallet.
    if (results.some(({ isClientVerifiable, isEligible }) => !isClientVerifiable || isEligible)) {
        return { eligible: true };
    }

    return {
        eligible: false,
        ineligibleCroutonMessage: instrumentInfo?.error_comms?.trim() || APPLY_COUPON_TEXTS.PAYMENT_APP_NOT_INSTALLED,
    };
};
