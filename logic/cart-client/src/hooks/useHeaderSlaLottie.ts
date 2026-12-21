import { useContext, useEffect, useMemo, useRef, useState } from "react";

import { CartContext } from "@cart-client/contexts/CartContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";
import { getCloudinaryRawUrl, isEmpty } from "@swiggy-private/js-utils";
import { ReviewedCart } from "@swiggy-private/cart-types";

import {
    getCartSplashLottieFrequencyCappingKey,
    HEADER_SLA_LOTTIE_FREQUENCY_KEY,
    isCartSplashLottieFrequencyCapReached,
    markCartSplashLottieFrequencyCapPlayed,
    SAVINGS_PILL_LOTTIE_FREQUENCY_KEY,
    SAVINGS_PILL_LOTTIE_PLAYED_EVENT,
    shouldPlayHeaderSlaLottie,
} from "@cart-client/helpers/cartSplashLottieFrequency";
import { fetchAndModifyHeaderSlaLottie } from "@cart-client/helpers/headerSlaLottieHelpers";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";
import { getSavingsPillPresentationInfo, hasSavingsPillLottie } from "@cart-client/helpers/SavingsPill";

export function useHeaderSlaLottie(
    lottieId?: string,
    slaText?: string,
): {
    shouldShowLottie: boolean;
    shouldPlayLottie: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lottieData: any | null;
} {
    const { cartState } = useContext(CartContext);
    const { data } = useContext(CartFlowContext);
    const { reviewedCart: cartResponse } = cartState;
    const isMROCart = isMROFlow(data?.cartSource);
    const [hasSavingsLottiePlayed, setHasSavingsLottiePlayed] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [lottieData, setLottieData] = useState<any | null>(null);
    const loadedForKeyRef = useRef<string | null>(null);

    const headerSlaLottieLoadKey = useMemo(() => {
        if (isEmpty(lottieId) || isEmpty(slaText)) {
            return null;
        }

        return `${lottieId}|${slaText}`;
    }, [lottieId, slaText]);

    const frequencyCappingKey = useMemo(
        () => getCartSplashLottieFrequencyCappingKey(cartResponse, isMROCart),
        [cartResponse, isMROCart],
    );

    const [frequencyCap, setFrequencyCap] = useState<{
        frequencyCappingKey: string | null;
        eligibilityKey: string | null;
        isCapped: boolean;
    } | null>(null);

    useEffect(() => {
        setFrequencyCap({
            frequencyCappingKey,
            eligibilityKey: headerSlaLottieLoadKey,
            isCapped: isCartSplashLottieFrequencyCapReached(HEADER_SLA_LOTTIE_FREQUENCY_KEY, frequencyCappingKey),
        });
    }, [frequencyCappingKey, headerSlaLottieLoadKey]);

    const hasResolvedFrequencyCap =
        frequencyCap?.frequencyCappingKey === frequencyCappingKey &&
        frequencyCap?.eligibilityKey === headerSlaLottieLoadKey;
    const isHeaderFrequencyCapped = !hasResolvedFrequencyCap || frequencyCap.isCapped;

    const isSavingsAlreadyPlayed = useMemo(
        () => isCartSplashLottieFrequencyCapReached(SAVINGS_PILL_LOTTIE_FREQUENCY_KEY, frequencyCappingKey),
        [frequencyCappingKey],
    );

    const savingsPresentation = useMemo(
        () => getSavingsPillPresentationInfo(cartResponse as ReviewedCart),
        [cartResponse],
    );
    const savingsHasLottie = savingsPresentation != null && hasSavingsPillLottie(savingsPresentation);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        const onSavingsLottiePlayed = () => setHasSavingsLottiePlayed(true);
        window.addEventListener(SAVINGS_PILL_LOTTIE_PLAYED_EVENT, onSavingsLottiePlayed);

        return () => window.removeEventListener(SAVINGS_PILL_LOTTIE_PLAYED_EVENT, onSavingsLottiePlayed);
    }, []);

    const lottieUrl = useMemo(() => {
        if (isEmpty(lottieId)) {
            return null;
        }

        return getCloudinaryRawUrl(lottieId) || null;
    }, [lottieId]);

    useEffect(() => {
        if (isHeaderFrequencyCapped) {
            return;
        }

        if (isEmpty(lottieUrl) || isEmpty(slaText) || isEmpty(headerSlaLottieLoadKey)) {
            setLottieData(null);
            loadedForKeyRef.current = null;
            return;
        }

        if (loadedForKeyRef.current === headerSlaLottieLoadKey) {
            return;
        }

        let cancelled = false;
        setLottieData(null);

        fetchAndModifyHeaderSlaLottie(lottieUrl, slaText)
            .then((data) => {
                if (cancelled) {
                    return;
                }

                if (data == null) {
                    loadedForKeyRef.current = null;
                    setLottieData(null);
                    return;
                }

                loadedForKeyRef.current = headerSlaLottieLoadKey;
                setLottieData(data);
            })
            .catch(() => {
                if (!cancelled) {
                    loadedForKeyRef.current = null;
                    setLottieData(null);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [lottieUrl, slaText, headerSlaLottieLoadKey, isHeaderFrequencyCapped]);

    const isSavingsLottiePending = savingsHasLottie && !isSavingsAlreadyPlayed && !hasSavingsLottiePlayed;
    const shouldShowLottie = lottieData != null && !isHeaderFrequencyCapped;
    const shouldPlayLottie = shouldPlayHeaderSlaLottie(shouldShowLottie, isSavingsLottiePending);

    useEffect(() => {
        if (!shouldPlayLottie || isEmpty(frequencyCappingKey)) {
            return;
        }

        markCartSplashLottieFrequencyCapPlayed(HEADER_SLA_LOTTIE_FREQUENCY_KEY, frequencyCappingKey);
    }, [shouldPlayLottie, frequencyCappingKey]);

    return { shouldShowLottie, shouldPlayLottie, lottieData };
}
