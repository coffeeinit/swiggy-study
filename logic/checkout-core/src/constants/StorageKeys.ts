/**
 * Shared storage key constants for scenes/dineout full payment flow.
 * Used by both dineout-cart-client and payment-client packages.
 */

/** Key to identify if the current flow is a scenes full payment flow */
export const SCENES_FULL_PAYMENT_FLOW_KEY = "isScenesFullPaymentFlow";

/** Key to store the order ID for scenes full payment flow */
export const SCENES_FULL_PAYMENT_ORDER_ID_KEY = "scenesFullPaymentOrderId";

/**
 * Session-storage key for the cached turbo-checkout UPI-intent available methods.
 * Written/cleared by cart (on payment-coupon apply) and read by the payment chunk
 * (payment-client `useUpiMethodsAvailable`). Owned here so neither side hardcodes it.
 */
export const TURBO_CHECKOUT_UPI_INTENT_METHODS = "turbo_upi_intent_available_methods";

/**
 * Session-storage key for Android UPI package names prefetched on cart mount.
 * Written by cart via checkout-core; read by payment-client instrument linking.
 */
export const POR_AVAILABLE_UPI_APP_LIST_SESSION_STORE = "por_available_upi_app_list_session_store";

/** Bridge call timeout for UPI app list prefetch and client-side eligibility checks */
export const UPI_CLIENT_ELIGIBILITY_TIMEOUT_MS = 2500;
