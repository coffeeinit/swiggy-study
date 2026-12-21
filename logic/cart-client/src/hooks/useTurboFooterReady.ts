import { useCallback, useState } from "react";

import { endTurboGpoLoadMark } from "@swiggy-private/checkout-core";

export const useTurboFooterReady = (shouldRenderTurboPayment: boolean, isCartUpdateInProgress: boolean) => {
    const [isTurboLoaded, setIsTurboLoaded] = useState(false);

    const onTurboLoaded = useCallback(
        (paymentMethod?: string) => {
            if (!isCartUpdateInProgress) {
                setIsTurboLoaded(true);
                endTurboGpoLoadMark(paymentMethod || "");
            }
        },
        [isCartUpdateInProgress],
    );

    if ((!shouldRenderTurboPayment || isCartUpdateInProgress) && isTurboLoaded) {
        setIsTurboLoaded(false);
    }

    return {
        isTurboFooterReady: !shouldRenderTurboPayment || isTurboLoaded,
        onTurboLoaded,
    };
};
