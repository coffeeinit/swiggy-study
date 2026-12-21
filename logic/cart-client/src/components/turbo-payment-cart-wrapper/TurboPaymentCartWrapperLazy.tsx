import React, { useEffect } from "react";
import { createLazyBoundary, TurboPaymentWidgetShimmer } from "@swiggy-private/core-ui";
import { ASYNC_PAYMENT_SURFACE, recordChunkLoadExhausted, withChunkLoadNR } from "@swiggy-private/checkout-core";
import type { TurboPaymentCartWrapperProps } from "./TurboPaymentCartWrapper";

const TurboPaymentLoadErrorFallback = ({
    error,
    onError,
}: Pick<TurboPaymentCartWrapperProps, "onError"> & { error: Error }) => {
    useEffect(() => {
        recordChunkLoadExhausted(ASYNC_PAYMENT_SURFACE.TURBO_CART_WRAPPER, error);
        onError();
    }, [error, onError]);

    return null;
};

export const TurboPaymentCartWrapperLazy = createLazyBoundary<TurboPaymentCartWrapperProps>(
    withChunkLoadNR(ASYNC_PAYMENT_SURFACE.TURBO_CART_WRAPPER, () =>
        import(
            /* webpackChunkName: "payment_main" */
            "./TurboPaymentCartWrapper"
        ).then((m) => ({ default: m.default })),
    ),
    <TurboPaymentWidgetShimmer />,
    (error, props) => <TurboPaymentLoadErrorFallback error={error} onError={props.onError} />,
);
