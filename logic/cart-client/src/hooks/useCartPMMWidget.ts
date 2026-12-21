import { useCallback, useContext, useMemo, useRef } from "react";

// internal-deps
import { isEmpty } from "@swiggy-private/js-utils";
import { AnalyticsContext } from "@swiggy-private/checkout-core";
import { RenderingDetails } from "@swiggy-private/cart-types";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";

// hooks
import { useCartPMMAsset } from "@cart-client/hooks/useCartPMMAsset";
import {
    useFrequencyCappingCounter,
} from "@cart-client/hooks/useFrequencyCappingCounter";

// helpers
import {
    getCartPMMAsset,
    getCartPMMBannerData,
    getCartPMMCtaLink,
    getCartPMMFrequencyCappingConfig,
} from "@cart-client/helpers/CartPMMWidget";
import { navigateToDeeplinkGenericHelper } from "@cart-client/helpers/Cart";

// analytics
import { clickCartPMMWidget, impressionCartPMMWidget } from "@cart-client/analytics/events";

export interface CartPMMWidgetState {
    shouldRender: boolean;
    isWithinFrequencyCap: boolean;
    aspectRatio: number;
    isLottie: boolean;
    imageUrl: string;
    lottieData: unknown;
    onImpression: VoidFunction;
    onClick: VoidFunction;
}

export const useCartPMMWidget = (widgetData: RenderingDetails): CartPMMWidgetState => {
    const { cartState } = useContext(CartContext);
    const { clickEvent, impressionEvent } = useContext(AnalyticsContext);
    const { reviewedCart: cartResponse } = cartState;

    const bannerData = useMemo(() => getCartPMMBannerData(widgetData), [widgetData]);
    const asset = useMemo(() => getCartPMMAsset(bannerData), [bannerData]);
    const ctaLink = useMemo(() => getCartPMMCtaLink(bannerData), [bannerData]);
    const cappingConfig = useMemo(() => getCartPMMFrequencyCappingConfig(bannerData), [bannerData]);
    const isWithinFrequencyCap = useFrequencyCappingCounter(cappingConfig);

    // Only resolve the asset when we know the banner will actually be shown.
    // This prevents downloading the lottie/image when frequency cap has been exceeded.
    const { isAssetReady, isLottie, imageUrl, lottieData } = useCartPMMAsset(isWithinFrequencyCap ? asset : undefined);

    const eventParams = useMemo(
        () => ({
            widgetKey: widgetData?.key,
            assetType: asset?.type,
            assetLink: asset?.link,
            ctaLink,
            cappingKey: cappingConfig?.cappingKey,
            cartId: String(cartResponse?.data?.cartId ?? ""),
            originalCartId: String(cartResponse?.data?.originalCartId ?? ""),
        }),
        [
            widgetData?.key,
            asset?.type,
            asset?.link,
            ctaLink,
            cappingConfig?.cappingKey,
            cartResponse?.data?.cartId,
            cartResponse?.data?.originalCartId,
        ],
    );

    // ElementObserver re-fires onViewEnter on every render while in view, so guard to one event.
    const hasFiredImpression = useRef(false);

    const onImpression = useCallback(() => {
        if (hasFiredImpression.current) return;

        hasFiredImpression.current = true;
        impressionCartPMMWidget(impressionEvent, eventParams);
    }, [impressionEvent, eventParams]);

    const onClick = useCallback(() => {
        clickCartPMMWidget(clickEvent, eventParams);

        if (!isEmpty(ctaLink)) {
            navigateToDeeplinkGenericHelper(ctaLink);
        }
    }, [clickEvent, eventParams, ctaLink]);

    return {
        shouldRender: isAssetReady && isWithinFrequencyCap,
        isWithinFrequencyCap,
        aspectRatio: asset?.aspect_ratio ?? 0,
        isLottie,
        imageUrl,
        lottieData,
        onImpression,
        onClick,
    };
};
