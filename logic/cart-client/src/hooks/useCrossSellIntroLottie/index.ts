/* eslint-disable @typescript-eslint/naming-convention */
import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { CartOverlaysContext } from "@swiggy-private/checkout-core";
import { GlobalOverlayPriority, LottieIds, OverlayType } from "@swiggy-private/cart-types";

import { CartContext } from "@cart-client/contexts/CartContext";
import { isMROFlow, logMROCrossSellEventsIntoNR, normaliseId } from "@cart-client/helpers/MROFoodCart";
import { hasLottiePlayedForRestaurant, markLottiePlayedForRestaurant } from "./helpers";
import { UseCrossSellIntroLottieReturn } from "./types";

export const MRO_CROSS_SELL_RESTAURANT_LOTTIE = LottieIds.MRO_CROSS_SELL_RESTAURANT_LOTTIE;

// Restaurant of the cart currently shown: the selected child cart in MRO, the cart itself in BAU.
export const getCartRestaurantId = (localCart: unknown, isMROCart: boolean): string => {
    if (isMROCart) {
        const rxids = (localCart as { selected_rxids?: string[] })?.selected_rxids;
        return normaliseId(rxids?.[0]);
    }
    return normaliseId((localCart as { restaurantId?: number | string })?.restaurantId);
};

export const useCrossSellIntroLottie = (hasSuggestion: boolean): UseCrossSellIntroLottieReturn => {
    const { registerOverlays, enabledOverlayId, onCloseOverlay, onCloseOverlayImmediate } =
        useContext(CartOverlaysContext);
    const { cartState } = useContext(CartContext);

    const isMROCart = isMROFlow();
    const cartRestaurantId = getCartRestaurantId(cartState.localCart, isMROCart);

    // Set once the overlay slot opens; stops repeated close calls and the unmount cleanup
    // from closing a play that already finished.
    const hasClosedCurrentPlayRef = useRef(true);
    // Re-arms registration when a tab switch (RX1 -> RX2) brings a new restaurant into view.
    const registeredForRestaurantRef = useRef("");

    // Storage is re-read only when the cart's restaurant changes.
    const hasPlayedForCartRestaurant = useMemo(
        () => hasLottiePlayedForRestaurant(cartRestaurantId),
        [cartRestaurantId],
    );

    useEffect(() => {
        if (
            !hasSuggestion ||
            hasPlayedForCartRestaurant ||
            !cartRestaurantId ||
            registeredForRestaurantRef.current === cartRestaurantId
        ) {
            return;
        }
        registerOverlays({
            overlayType: OverlayType.MRO_CROSS_SELL_RESTAURANT,
            priority: GlobalOverlayPriority.MRO_CROSS_SELL_RESTAURANT,
            id: MRO_CROSS_SELL_RESTAURANT_LOTTIE,
        });
        registeredForRestaurantRef.current = cartRestaurantId;
    }, [hasSuggestion, hasPlayedForCartRestaurant, cartRestaurantId, registerOverlays]);

    useEffect(() => {
        if (enabledOverlayId !== MRO_CROSS_SELL_RESTAURANT_LOTTIE) {
            return;
        }
        hasClosedCurrentPlayRef.current = false;
        markLottiePlayedForRestaurant(cartRestaurantId);
    }, [enabledOverlayId, cartRestaurantId]);

    const onIntroLottieComplete = useCallback(() => {
        if (!hasClosedCurrentPlayRef.current) {
            hasClosedCurrentPlayRef.current = true;
            onCloseOverlayImmediate();
        }
    }, [onCloseOverlayImmediate]);

    // LottieAnimation's onError carries no payload, so we log a fixed failure marker.
    const onIntroLottieError = useCallback(() => {
        logMROCrossSellEventsIntoNR({
            type: "cross_sell_restaurant_intro_lottie_failed",
            lottieId: MRO_CROSS_SELL_RESTAURANT_LOTTIE,
        });
        onIntroLottieComplete();
    }, [onIntroLottieComplete]);

    useEffect(() => {
        return () => {
            if (registeredForRestaurantRef.current && !hasClosedCurrentPlayRef.current) {
                onCloseOverlay();
            }
        };
    }, [onCloseOverlay]);

    return {
        shouldPlayIntroLottie: enabledOverlayId === MRO_CROSS_SELL_RESTAURANT_LOTTIE && !hasPlayedForCartRestaurant,
        isIntroLottieSkipped: hasPlayedForCartRestaurant,
        onIntroLottieComplete,
        onIntroLottieError,
    };
};
