import React from "react";
import type { PaymentMethodFeesOptIn, PaymentMethodFeesOptInPayload } from "@swiggy-private/cart-types";
export type { PaymentMethodFeesOptIn, PaymentMethodFeesOptInPayload };

export interface TurboAmountMismatchReloadTelemetry {
    currentReloadCount: number;
    isMaxReloadCountBreached: boolean;
}

/**
 * Cart mutations needed by payment-ui widgets rendered inside the cart (e.g. COD fees consent).
 * Provided by cart-client; absent on the payments page, so consumers must no-op when handlers are missing.
 */
export interface SharedCartPaymentContextValue {
    updateCartInProgress?: boolean;
    /** Merges `payload` into the current local cart and fires update-cart. Does not wait for the response. */
    optInPaymentMethodFees?: (payload: PaymentMethodFeesOptInPayload) => void;
    /**
     * Hides a mounted cart savings popup before a payment-driven update-cart.
     * Covers the auto-applied coupon modal (get-cart, `showCouponModal`) and the
     * trade-discount delight popup. Update-cart rewrites the same card data, so the
     * popup must unmount first or it stays open with the new copy.
     */
    hideDelightPopup?: VoidFunction;
    /** DOM id of `CartPaymentSharedControlledHalfcard`; used as DLS `HalfCard` `root` selector. */
    sharedHalfCardRootId?: string;
    /** MRO cart: session-capped reload + telemetry when GPO amount mismatches cart total */
    handleTurboAmountMismatch?: () => TurboAmountMismatchReloadTelemetry;
}

export const SharedCartPaymentContext = React.createContext<SharedCartPaymentContextValue>({});

if (__DEV__) {
    SharedCartPaymentContext.displayName = "SharedCartPaymentContext";
}
