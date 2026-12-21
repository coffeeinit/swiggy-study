import React, { useEffect } from "react";
import { createLazyBoundary } from "@swiggy-private/core-ui";
import { ASYNC_PAYMENT_SURFACE, recordChunkLoadExhausted, withChunkLoadNR } from "@swiggy-private/checkout-core";
// eslint-disable-next-line monorepo/no-internal-import
import type { CartFooterPaymentWidgetsProps } from "@swiggy-private/payment-client/components/turbo-payment/CartFooterPaymentWidgets";

// Renders nothing, exactly like the previous `errorFallback: null`, but records
// the terminal chunk-load failure to NR first. Without this the footer widgets
// (e.g. the bill-to-company toggle) silently vanish on a failed payment_main
// fetch with no signal at all.
const CartFooterWidgetsLoadError = ({ error }: { error: Error }) => {
    useEffect(() => {
        recordChunkLoadExhausted(ASYNC_PAYMENT_SURFACE.CART_FOOTER_WIDGETS, error);
    }, [error]);

    return null;
};

export const CartFooterPaymentWidgetsLazy = createLazyBoundary<CartFooterPaymentWidgetsProps>(
    withChunkLoadNR(ASYNC_PAYMENT_SURFACE.CART_FOOTER_WIDGETS, () =>
        import(
            /* webpackChunkName: "payment_main" */
            // eslint-disable-next-line monorepo/no-internal-import
            "@swiggy-private/payment-client/components/turbo-payment/CartFooterPaymentWidgets"
        ).then((m) => ({ default: m.default })),
    ),
    null,
    (error) => <CartFooterWidgetsLoadError error={error} />,
);
