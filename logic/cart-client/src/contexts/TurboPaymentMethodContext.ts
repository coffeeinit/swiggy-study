import React, { useContext } from "react";
import type { ResolvedTurboPaymentMethod, TurboPaymentMethodResolution } from "@swiggy-private/payment-client";

export interface TurboPaymentMethodContextValue {
    turboPaymentMethod: ResolvedTurboPaymentMethod | null;
    isCodSelected: boolean;
    isAwaitingTurboPaymentMethod: boolean;
    setTurboPaymentMethodResolution: (resolution: TurboPaymentMethodResolution) => void;
}

export const INITIAL_TURBO_PAYMENT_METHOD_VALUE: TurboPaymentMethodContextValue = {
    turboPaymentMethod: null,
    isCodSelected: false,
    isAwaitingTurboPaymentMethod: false,
    setTurboPaymentMethodResolution: () => undefined,
};

const TurboPaymentMethodContext = React.createContext<TurboPaymentMethodContextValue>(
    INITIAL_TURBO_PAYMENT_METHOD_VALUE,
);

if (__DEV__) {
    TurboPaymentMethodContext.displayName = "TurboPaymentMethodContext";
}

export const useTurboPaymentMethod = (): TurboPaymentMethodContextValue => useContext(TurboPaymentMethodContext);

export const TurboPaymentMethodProvider = TurboPaymentMethodContext.Provider;
