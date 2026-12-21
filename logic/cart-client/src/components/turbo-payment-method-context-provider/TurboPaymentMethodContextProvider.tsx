import React, { ReactElement, useCallback, useMemo, useState } from "react";
import type { TurboPaymentMethodResolution } from "@swiggy-private/payment-client";

import {
    TurboPaymentMethodProvider,
    TurboPaymentMethodContextValue,
} from "@cart-client/contexts/TurboPaymentMethodContext";

export interface TurboPaymentMethodContextProviderProps {
    children: React.ReactNode;
}

export function TurboPaymentMethodContextProvider({ children }: TurboPaymentMethodContextProviderProps): ReactElement {
    const [resolution, setResolution] = useState<TurboPaymentMethodResolution>({
        paymentMethod: null,
        isResolving: true,
    });

    const setTurboPaymentMethodResolution = useCallback(
        ({ isResolving, paymentMethod }: TurboPaymentMethodResolution) => {
            setResolution((previous) => {
                const nextPaymentMethod = isResolving ? previous.paymentMethod : paymentMethod;

                const isUnchanged =
                    previous.isResolving === isResolving &&
                    previous.paymentMethod?.paymentCode === nextPaymentMethod?.paymentCode &&
                    previous.paymentMethod?.isCod === nextPaymentMethod?.isCod;

                return isUnchanged ? previous : { isResolving, paymentMethod: nextPaymentMethod };
            });
        },
        [],
    );

    const turboPaymentMethodContextValue = useMemo<TurboPaymentMethodContextValue>(
        () => ({
            turboPaymentMethod: resolution.paymentMethod,
            isCodSelected: resolution.paymentMethod?.isCod ?? false,
            isAwaitingTurboPaymentMethod: resolution.isResolving,
            setTurboPaymentMethodResolution,
        }),
        [resolution, setTurboPaymentMethodResolution],
    );

    return <TurboPaymentMethodProvider value={turboPaymentMethodContextValue}>{children}</TurboPaymentMethodProvider>;
}
