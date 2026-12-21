// deps
import React, { memo, useContext, useEffect, useMemo, useState } from "react";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { AnalyticsContext } from "@swiggy-private/checkout-core";

// hooks
import { useSavingsPillLottie } from "@cart-client/hooks/useSavingsPillLottie";

// helpers
import {
    getSavingsPillPresentationInfo,
    hasSavingsPillLottie,
    hasSavingsPillStaticContent,
} from "@cart-client/helpers/SavingsPill";
import { SAVINGS_PILL_LOTTIE_PLAYED_EVENT } from "@cart-client/helpers/cartSplashLottieFrequency";
import {
    buildImpressionSavingCroutonParamsFromPresentation,
    impressionSavingCrouton,
} from "@cart-client/analytics/events/SavingsPill";

// internal-deps
import { LottieAnimation } from "@swiggy-private/core-ui";
import { useSavingsBannerAnimation } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";
import { SavingsPillWidget } from "@swiggy-private/cart-ui";

import { AttentionFrame } from "./styles";
import { useSavingsPillAttention } from "./useSavingsPillAttention";

export const SavingsPillWidgetWrapper = () => {
    const { cartState } = useContext(CartContext);
    const { impressionEvent } = useContext(AnalyticsContext);
    const { reviewedCart: cartResponse } = cartState;
    const [hasSavingsLottiePlayed, setHasSavingsLottiePlayed] = useState(false);

    const presentationInfo = useMemo(() => getSavingsPillPresentationInfo(cartResponse), [cartResponse]);
    const showLottie = presentationInfo != null && hasSavingsPillLottie(presentationInfo);

    const { shouldRenderLottie, lottieData, handleLottieError, isFrequencyCapped, fetchFailed, willPlaySavingsLottie } =
        useSavingsPillLottie({
            presentationInfo: showLottie ? presentationInfo : null,
        });

    const { shouldPlayAnimation, onAnimationComplete } = useSavingsBannerAnimation({
        shouldRegister: willPlaySavingsLottie,
    });

    const isSavingsLottiePending = willPlaySavingsLottie && !hasSavingsLottiePlayed;
    const shouldPlaySavingsLottie = shouldPlayAnimation && !hasSavingsLottiePlayed;

    useEffect(() => {
        if (isSavingsLottiePending || typeof window === "undefined") {
            return;
        }

        window.dispatchEvent(new CustomEvent(SAVINGS_PILL_LOTTIE_PLAYED_EVENT));
    }, [isSavingsLottiePending]);

    useEffect(() => {
        if (isEmpty(presentationInfo)) {
            return;
        }

        const impressionParams = buildImpressionSavingCroutonParamsFromPresentation(presentationInfo);
        if (isEmpty(impressionParams)) {
            return;
        }

        impressionSavingCrouton(impressionEvent, impressionParams);
    }, [presentationInfo, impressionEvent]);

    const isStaticPillVisible =
        !isEmpty(presentationInfo) &&
        !(showLottie && !isFrequencyCapped && !fetchFailed) &&
        hasSavingsPillStaticContent(presentationInfo);
    const { playAttention, startAttention, stopAttention } = useSavingsPillAttention(isStaticPillVisible);

    if (isEmpty(presentationInfo)) {
        return null;
    }

    if (showLottie && !isFrequencyCapped && !fetchFailed) {
        return (
            <SavingsPillWidget
                variant="lottie"
                lottieSlot={
                    shouldRenderLottie && !isEmpty(lottieData) ? (
                        <LottieAnimation
                            animationData={lottieData}
                            visible={true}
                            playLottie={shouldPlaySavingsLottie}
                            autoplay={shouldPlaySavingsLottie}
                            loop={false}
                            backwardSpeed={1}
                            forwardSpeed={1}
                            playIfVisible={false}
                            onError={() => {
                                handleLottieError();
                                onAnimationComplete();
                            }}
                            onPlayComplete={() => {
                                setHasSavingsLottiePlayed(true);
                                onAnimationComplete();
                            }}
                            preserveAspect="xMidYMid meet"
                            enableFrameEvent={false}
                            isOnFileChangeEnabled
                        />
                    ) : undefined
                }
            />
        );
    }

    if (!hasSavingsPillStaticContent(presentationInfo)) {
        return null;
    }

    return (
        <AttentionFrame type="button" $play={playAttention} onClick={startAttention}>
            <SavingsPillWidget
                variant="static"
                icon={presentationInfo.icon}
                savingMessage={presentationInfo.saving_message}
                shimmerMessage={playAttention}
                onMessageShimmerEnd={stopAttention}
            />
        </AttentionFrame>
    );
};

export default memo(SavingsPillWidgetWrapper);
