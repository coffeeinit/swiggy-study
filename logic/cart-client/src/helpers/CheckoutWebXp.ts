import { BOOLEAN_AS_STRING } from "@swiggy-private/cart-types";
import { Storage } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

/**
 * Session flag for checkoutWebXP `session_expired_guest_cart_retry`.
 * Synced via useSyncSessionExpiredGuestCartRetryXp when getConfigValue resolves; read in updateCartPublic on 999.
 *
 * Temporary rollout gate — remove key, sync hook, and read when XP is fully rolled out.
 */
export const SESSION_EXPIRED_GUEST_CART_RETRY_SESSION_KEY = "checkout_web_session_expired_guest_cart_retry";

/** True only when cached checkoutWebXP value is the string `"true"` from native config. */
export const isSessionExpiredGuestCartRetryEnabled = (): boolean =>
    Storage.getItem<string>(SESSION_EXPIRED_GUEST_CART_RETRY_SESSION_KEY) === BOOLEAN_AS_STRING.TRUE;

/** Writes the resolved checkoutWebXP value; skip when XP is not loaded yet — leave cache unchanged. */
export const syncSessionExpiredGuestCartRetryXp = (xpValue: string | undefined): void => {
    if (isEmpty(xpValue)) {
        return;
    }
    Storage.setItem(SESSION_EXPIRED_GUEST_CART_RETRY_SESSION_KEY, xpValue);
};
