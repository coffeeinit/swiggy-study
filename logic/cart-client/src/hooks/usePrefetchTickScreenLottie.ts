import { useContext, useEffect, useRef } from "react";

// Utils
import { getCloudinaryRawUrl } from "@swiggy-private/js-utils";

// Constants
import {
    FESTIVE_END_DATE,
    FESTIVE_LOTTIE_ASSETS,
    FESTIVE_START_DATE,
    isDateWithinInterval,
    LOTTIE_ASSETS,
} from "@swiggy-private/core-ui";
import { isGiftingCartSource } from "@cart-client/helpers/GiftingCart";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";

export const usePrefetchTickScreenLottie = () => {
    const { data } = useContext(CartFlowContext);

    const transitionLottieFetchRef = useRef<boolean>(false);
    const mroLottieFetchRef = useRef<boolean>(false);

    const isFestivePeriod = isDateWithinInterval(new Date(), FESTIVE_START_DATE, FESTIVE_END_DATE);
    const isGiftingCart = isGiftingCartSource(data?.cartSource);
    const isMroCart = isMROFlow(data?.cartSource);

    useEffect(() => {
        if (isFestivePeriod && !transitionLottieFetchRef.current) {
            fetch(getCloudinaryRawUrl(FESTIVE_LOTTIE_ASSETS.FESTIVE_TRANSITION_LOTTIE_FILE_ID) || "")
                .then(() => {
                    transitionLottieFetchRef.current = true;
                })
                .catch();
        }
        if (isMroCart && !mroLottieFetchRef.current) {
            Promise.all([
                fetch(getCloudinaryRawUrl(LOTTIE_ASSETS.TRANSITION_LOTTIE_MRO) || ""),
                fetch(getCloudinaryRawUrl(LOTTIE_ASSETS.TRANSITION_LOTTIE_MRO_STRIP) || ""),
            ])
                .then(() => {
                    mroLottieFetchRef.current = true;
                })
                .catch();
        }
    }, [isFestivePeriod, isGiftingCart, isMroCart]);
};
