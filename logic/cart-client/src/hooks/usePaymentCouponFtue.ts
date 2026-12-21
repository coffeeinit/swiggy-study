import { useCallback, useEffect, useRef, useState } from "react";

import { ApplyCouponsWidgetInfo, CartBannerAssetType } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

import { getCartPMMFrequencyCappingConfig } from "@cart-client/helpers/CartPMMWidget";
import { useCartPMMAsset } from "@cart-client/hooks/useCartPMMAsset";
import { FrequencyCappingConfig, useFrequencyCappingCounter } from "@cart-client/hooks/useFrequencyCappingCounter";

export interface UsePaymentCouponFtueResult {
    showLottie: boolean;
    lottieData: unknown;
    completeFtue: VoidFunction;
}

export interface UsePaymentCouponFtueOptions {
    /** false skips the counter write. Prefetch uses this so the row still records the view. */
    recordView?: boolean;
}

export const usePaymentCouponFtue = (
    paymentCouponWidget: ApplyCouponsWidgetInfo["payment_coupon"],
    enabled: boolean,
    options?: UsePaymentCouponFtueOptions,
): UsePaymentCouponFtueResult => {
    const [ftueConfig, setFtueConfig] = useState<FrequencyCappingConfig>();
    const configCapturedRef = useRef(false);
    const [hasCompletedAnimation, setHasCompletedAnimation] = useState(false);

    const ftueData = paymentCouponWidget?.ftue_data;
    const asset = ftueData?.asset;
    const hasLottieAsset = asset?.type === CartBannerAssetType.LOTTIE && !isEmpty(asset?.link);

    // `useFrequencyCappingCounter` counts a view per config object, and every cart refresh brings a
    // new `ftue_data` object, so capture the config once per mount.
    useEffect(() => {
        if (!enabled || !hasLottieAsset || configCapturedRef.current) {
            return;
        }
        const config = getCartPMMFrequencyCappingConfig(ftueData);
        if (isEmpty(config)) {
            return;
        }
        setFtueConfig({ ...config, enableSessionIdBasedCounter: true });
        configCapturedRef.current = true;
    }, [enabled, hasLottieAsset, ftueData]);

    const recordView = options?.recordView !== false;
    const isWithinFrequencyCap = useFrequencyCappingCounter(enabled ? ftueConfig : undefined, recordView);

    const { isAssetReady, lottieData } = useCartPMMAsset(isWithinFrequencyCap ? asset : undefined);

    const completeFtue = useCallback(() => {
        setHasCompletedAnimation(true);
    }, []);

    return {
        showLottie: enabled && isWithinFrequencyCap && isAssetReady && !hasCompletedAnimation,
        lottieData,
        completeFtue,
    };
};
