// deps
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

// helpers
import { getCloudinaryRawUrl, isEmpty } from "@swiggy-private/js-utils";
import type { LexusThemePresentationInfo } from "@swiggy-private/cart-types";
import {
    getCartSplashLottieFrequencyCappingKey,
    isCartSplashLottieFrequencyCapReached,
    markCartSplashLottieFrequencyCapPlayed,
    SAVINGS_PILL_LOTTIE_FREQUENCY_KEY,
} from "@cart-client/helpers/cartSplashLottieFrequency";
import { fetchAndModifySavingsPillLottie, getSavingsPillAmount } from "@cart-client/helpers/savingsPillLottieHelpers";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";

interface UseSavingsPillLottieParams {
    presentationInfo: LexusThemePresentationInfo | null;
}

interface UseSavingsPillLottieReturn {
    shouldRenderLottie: boolean;
    lottieData: any | null; // eslint-disable-line @typescript-eslint/no-explicit-any
    handleLottieError: VoidFunction;
    isFrequencyCapped: boolean;
    fetchFailed: boolean;
    willPlaySavingsLottie: boolean;
}

export const useSavingsPillLottie = ({ presentationInfo }: UseSavingsPillLottieParams): UseSavingsPillLottieReturn => {
    const { cartState } = useContext(CartContext);
    const { data } = useContext(CartFlowContext);
    const { reviewedCart: cartResponse } = cartState;
    const isMROCart = isMROFlow(data?.cartSource);

    const [lottieData, setLottieData] = useState<any | null>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
    const [fetchFailed, setFetchFailed] = useState(false);
    const isFetchingRef = useRef(false);
    const loadedForSavingsRef = useRef<number | null>(null);
    const hasMarkedFrequencyCapRef = useRef(false);

    const lottieAssetId = presentationInfo?.lottie;

    const lottieUrl = useMemo(() => {
        if (isEmpty(lottieAssetId)) {
            return null;
        }

        return getCloudinaryRawUrl(lottieAssetId) || null;
    }, [lottieAssetId]);

    const savingsAmount = useMemo(() => getSavingsPillAmount(cartResponse), [cartResponse]);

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
            eligibilityKey: lottieUrl,
            isCapped: isCartSplashLottieFrequencyCapReached(SAVINGS_PILL_LOTTIE_FREQUENCY_KEY, frequencyCappingKey),
        });
    }, [frequencyCappingKey, lottieUrl]);

    const hasResolvedFrequencyCap =
        frequencyCap?.frequencyCappingKey === frequencyCappingKey && frequencyCap?.eligibilityKey === lottieUrl;
    const isFrequencyCapped = !hasResolvedFrequencyCap || frequencyCap.isCapped;

    useEffect(() => {
        if (isEmpty(lottieUrl) || fetchFailed || isFrequencyCapped) {
            return;
        }

        if (!savingsAmount || savingsAmount <= 0) {
            setLottieData(null);
            loadedForSavingsRef.current = null;
            return;
        }

        if (lottieData !== null && loadedForSavingsRef.current === savingsAmount) {
            return;
        }

        if (lottieData !== null && hasMarkedFrequencyCapRef.current) {
            return;
        }

        if (isFetchingRef.current) {
            return;
        }

        const fetchAndModifyLottie = async () => {
            isFetchingRef.current = true;
            try {
                const data = await fetchAndModifySavingsPillLottie(lottieUrl, savingsAmount);

                if (data == null) {
                    setFetchFailed(true);
                    isFetchingRef.current = false;
                    return;
                }

                loadedForSavingsRef.current = savingsAmount;
                setLottieData(data);
                isFetchingRef.current = false;
            } catch (error) {
                recordNREvent({
                    eventType: NEWRELIC_TABLES.CART_LOTTIE_ERROR,
                    url: lottieUrl,
                    error: error instanceof Error ? error.name : JSON.stringify(error),
                    errorMessage: error instanceof Error ? error.message : JSON.stringify(error),
                    componentName: "SavingsPillWidget",
                });
                setFetchFailed(true);
                isFetchingRef.current = false;
            }
        };

        fetchAndModifyLottie();
    }, [lottieUrl, savingsAmount, fetchFailed, lottieData, isFrequencyCapped]);

    const shouldRenderLottie =
        !isEmpty(lottieUrl) &&
        !isFrequencyCapped &&
        !fetchFailed &&
        lottieData !== null &&
        savingsAmount > 0 &&
        !isEmpty(frequencyCappingKey);

    useEffect(() => {
        if (!shouldRenderLottie || hasMarkedFrequencyCapRef.current || isEmpty(frequencyCappingKey)) {
            return;
        }

        hasMarkedFrequencyCapRef.current = true;
        markCartSplashLottieFrequencyCapPlayed(SAVINGS_PILL_LOTTIE_FREQUENCY_KEY, frequencyCappingKey);
    }, [shouldRenderLottie, frequencyCappingKey]);

    const handleLottieError = useCallback(() => {
        recordNREvent({
            eventType: NEWRELIC_TABLES.CART_LOTTIE_ERROR,
            url: lottieUrl ?? "",
            error: "LottiePlayerError",
            errorMessage: "Savings pill lottie player failed",
            componentName: "SavingsPillWidget",
        });
        setFetchFailed(true);
    }, [lottieUrl]);

    return {
        shouldRenderLottie,
        lottieData,
        handleLottieError,
        isFrequencyCapped,
        fetchFailed,
        willPlaySavingsLottie: !isEmpty(lottieUrl) && !isFrequencyCapped && !fetchFailed && savingsAmount > 0,
    };
};
