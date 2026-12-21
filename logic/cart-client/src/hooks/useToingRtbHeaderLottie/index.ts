import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { CartContext } from "@cart-client/contexts/CartContext";
import {
    AnalyticsContext,
    CartOverlaysContext,
    DISABLE_FREQUENCY_CAPPING,
    ProceedMode,
    SessionVisibility,
    useLocalStorageBasedFrequencyCapping,
} from "@swiggy-private/checkout-core";
import { GlobalOverlayPriority, LottieIds, OverlayType } from "@swiggy-private/cart-types";
import { impressionToingRtbBanner } from "@cart-client/analytics/events/cartHeaderLottie";

import { TOING_RTB_HEADER_LOTTIE_STORAGE_KEY } from "./constants";
import { getToingRtbRxAndSessionIds } from "./helpers";

export interface UseToingRtbHeaderLottieParams {
    isRtbXpEnabled: boolean;
    skipFrequencyCapping?: boolean;
}

export interface UseToingRtbHeaderLottieReturn {
    shouldPlayAnimation: boolean;
    shouldShowLottie: boolean;
    showRtbFinalState: boolean;
    onAnimationComplete: VoidFunction;
    isWaitingForTurn: boolean;
    isAnimationInProgress: boolean;
}

export const useToingRtbHeaderLottie = ({
    isRtbXpEnabled,
    skipFrequencyCapping = false,
}: UseToingRtbHeaderLottieParams): UseToingRtbHeaderLottieReturn => {
    const { cartState } = useContext(CartContext);
    const { impressionEvent } = useContext(AnalyticsContext);
    const { registerOverlays, enabledOverlayId, onCloseOverlay } = useContext(CartOverlaysContext);

    const { rxId, sid } = useMemo(() => getToingRtbRxAndSessionIds(cartState.reviewedCart), [cartState.reviewedCart]);
    const frequencyCapId = useMemo(() => {
        if (skipFrequencyCapping) {
            return DISABLE_FREQUENCY_CAPPING;
        }
        return rxId && sid ? `${rxId}-${sid}` : undefined;
    }, [skipFrequencyCapping, rxId, sid]);
    const { shouldProceed } = useLocalStorageBasedFrequencyCapping({
        key: TOING_RTB_HEADER_LOTTIE_STORAGE_KEY,
        id: frequencyCapId,
        sessionVisibility: SessionVisibility.ONCE_PER_SESSION,
        maxFrequency: 1,
    });

    const shouldRegister = isRtbXpEnabled && !!rxId && !!sid && shouldProceed({ mode: ProceedMode.ONLY_CHECK });

    const isRegisteredRef = useRef(false);
    const hasStartedRef = useRef(false);
    const hasCompletedRef = useRef(false);
    const [isComplete, setIsComplete] = useState(false);
    const onCloseOverlayRef = useRef(onCloseOverlay);
    onCloseOverlayRef.current = onCloseOverlay;
    const enabledOverlayIdRef = useRef(enabledOverlayId);
    enabledOverlayIdRef.current = enabledOverlayId;

    useEffect(() => {
        hasStartedRef.current = false;
        hasCompletedRef.current = false;
        setIsComplete(false);
    }, [rxId, sid, skipFrequencyCapping]);

    useEffect(() => {
        if (!shouldRegister) {
            return;
        }

        registerOverlays({
            overlayType: OverlayType.LOTTIE,
            priority: GlobalOverlayPriority.LOTTIE_ANIMATION,
            id: LottieIds.TOING_RTB_HEADER_LOTTIE,
        });
        isRegisteredRef.current = true;
    }, [shouldRegister, registerOverlays, rxId, sid]);

    useEffect(() => {
        return () => {
            if (isRegisteredRef.current && enabledOverlayIdRef.current === LottieIds.TOING_RTB_HEADER_LOTTIE) {
                onCloseOverlayRef.current();
            }
        };
    }, []);

    const markAnimationConsumed = useCallback(() => {
        if (hasCompletedRef.current) {
            return false;
        }
        hasCompletedRef.current = true;
        setIsComplete(true);
        shouldProceed();

        impressionToingRtbBanner(impressionEvent, {
            sid,
            cartId: String(cartState.reviewedCart?.data?.cartId ?? ""),
            originalCartId: String(cartState.reviewedCart?.data?.originalCartId ?? ""),
        });

        return true;
    }, [shouldProceed, impressionEvent]);

    const onAnimationComplete = useCallback(() => {
        if (!markAnimationConsumed()) {
            return;
        }
    }, [markAnimationConsumed]);

    const isOurTurn = useMemo(() => {
        return enabledOverlayId === LottieIds.TOING_RTB_HEADER_LOTTIE;
    }, [enabledOverlayId]);

    useEffect(() => {
        /*
         * Initially isOurTurn is false, so no condition runs.
         * When RTB gets its turn, the component re-renders and the second else-if sets hasStartedRef to true.
         * If a popup interrupts it, the component re-renders and the last else-if calls markAnimationConsumed.
         * Completion updates isComplete and causes another render.
         * The first if then closes the overlay
         */
        if (isComplete && isOurTurn) {
            onCloseOverlay();
        } else if (!isComplete && isOurTurn) {
            hasStartedRef.current = true;
        } else if (!isComplete && hasStartedRef.current && !isOurTurn && Boolean(enabledOverlayId)) {
            markAnimationConsumed();
        }
    }, [enabledOverlayId, isComplete, isOurTurn, markAnimationConsumed, onCloseOverlay]);

    useEffect(() => {
        if (shouldRegister || !isRegisteredRef.current || hasCompletedRef.current || !isOurTurn) {
            return;
        }
        isRegisteredRef.current = false;
        hasStartedRef.current = false;
        onCloseOverlayRef.current();
    }, [shouldRegister, isOurTurn]);

    const isWaitingForTurn = shouldRegister && !isComplete && Boolean(enabledOverlayId) && !isOurTurn;

    const shouldPlayAnimation = shouldRegister && !isComplete && isOurTurn;
    const isAnimationInProgress = shouldRegister && !isComplete;
    const showRtbFinalState = isRtbXpEnabled && (isComplete || !shouldRegister || isWaitingForTurn);
    return {
        shouldPlayAnimation,
        shouldShowLottie: shouldPlayAnimation || showRtbFinalState,
        showRtbFinalState,
        onAnimationComplete,
        isWaitingForTurn,
        isAnimationInProgress,
    };
};
