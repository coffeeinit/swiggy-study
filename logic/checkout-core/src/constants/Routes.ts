import type { CheckoutRoute } from "@swiggy-private/checkout-types";

/**
 * Routes that use a non-overlapping (out-in) transition in the checkout router.
 * `readonly` so consumers (CheckoutRouter, payment-client's PaymentRouter / MiniRouter)
 * can't accidentally mutate the shared list at runtime.
 *
 * The values are inlined string literals of CheckoutRoute.CONFIRM_ORDER /
 * .PAYMENT_TXN_STATUS_POLLING, with a type-only import of the enum. Reading the
 * CheckoutRoute enum *object* here would throw under jest: this module is part of
 * checkout-core's constants barrel, which gets pulled in (via helpers) before the
 * checkout-types enum finishes initialising in some load orders, leaving
 * `CheckoutRoute` undefined at module init. The literals avoid that runtime
 * dependency; __tests__/Routes.test.ts asserts they stay in sync with the enum.
 */
export const OUT_IN_ROUTES: ReadonlyArray<CheckoutRoute> = [
    "confirm-order",
    "payment-txn-status-polling",
] as CheckoutRoute[];
