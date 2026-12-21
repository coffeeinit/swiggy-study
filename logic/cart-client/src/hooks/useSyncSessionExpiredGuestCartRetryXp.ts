import { useContext, useEffect } from "react";
import { CHECKOUT_WEB_XP, CheckoutWebDynamicConfigContext } from "@swiggy-private/checkout-core";
import { captureError } from "@swiggy-private/core-ui";
import { syncSessionExpiredGuestCartRetryXp } from "@cart-client/helpers/CheckoutWebXp";

/**
 * Caches checkoutWebXP.session_expired_guest_cart_retry in sessionStorage when native getConfigValue returns.
 *
 * We do this so updateCartPublic can read one session flag at 999-retry time instead of passing XP through
 * usePerformCartUpdate, useFetchCart, and MRO update hooks (fewer touch points during rollout).
 *
 * checkoutWebXP is async: the first update-cart can run before getConfigValue completes, so sessionStorage
 * may still be unset and guest retry will not run on that request even for treatment users.
 *
 * Remove this hook when the experiment is done and sessionStorage gating is no longer needed.
 */
export const useSyncSessionExpiredGuestCartRetryXp = (): void => {
    const { checkoutWebXP } = useContext(CheckoutWebDynamicConfigContext);

    useEffect(() => {
        try {
            syncSessionExpiredGuestCartRetryXp(checkoutWebXP[CHECKOUT_WEB_XP.SESSION_EXPIRED_GUEST_CART_RETRY]);
        } catch (error) {
            captureError(error);
        }
    }, [checkoutWebXP]);
};
