import { createLazyBoundary } from "@swiggy-private/core-ui";
import type { PaymentOffersInstrumentLinkingProps } from "@swiggy-private/payment-types";

/** Loads the linking UI only when the coupon page renders it, not in the cart's initial bundle. */
export const PaymentOffersInstrumentLinkingLazy = createLazyBoundary<PaymentOffersInstrumentLinkingProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        // eslint-disable-next-line monorepo/no-internal-import
        "@swiggy-private/payment-client/components/payment-offers-instrument-linking/PaymentOffersInstrumentLinking"
    ).then((loaded) => ({ default: loaded.PaymentOffersInstrumentLinking })),
);
