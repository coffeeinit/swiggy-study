import { useContext, useMemo, useCallback } from "react";

// internal deps
import { PARTY_DEALS_TYPE } from "@swiggy-private/cart-ui";
import { CrossSellPresentationInfo, NativeLocalCart } from "@swiggy-private/cart-types";
import { getNRErrorInfo, isEmpty } from "@swiggy-private/js-utils";

// contexts
import { AnalyticsContext, NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

// helpers
import { NUDGE_CART_CATEGORY_TYPE } from "@cart-client/constants/CartDeliverySpeed";
import {
    impressionCartDeliverySpeedNudge,
    impressionMagicItemsFtue,
    impressionMagicItemsTimer,
    impressionMagicItemsEmpty,
} from "@cart-client/analytics/events";

interface UseCrossSellM2ItemRendererArgs {
    presentationInfo?: CrossSellPresentationInfo;
    localCart?: NativeLocalCart;
    isMROCart: boolean;
    restaurantId?: string;
    goToMenu?: (restaurantId?: string | number) => void;
}

export const useCrossSellM2ItemRenderer = ({
    presentationInfo,
    localCart,
    isMROCart,
    restaurantId,
    goToMenu,
}: UseCrossSellM2ItemRendererArgs) => {
    const { impressionEvent } = useContext(AnalyticsContext);

    const isPartyDeals = useMemo(
        () => presentationInfo?.widget_properties_info?.type === PARTY_DEALS_TYPE,
        [presentationInfo?.widget_properties_info?.type],
    );

    const timerShown = useMemo(() => !isEmpty(presentationInfo?.timer_data), [presentationInfo?.timer_data]);

    const onError = useCallback(
        (error?: Error, errorInfo?: React.ErrorInfo) => {
            const errorEvents = getNRErrorInfo(error, errorInfo);
            recordNREvent({
                eventType: NEWRELIC_TABLES.CHECKOUT_WEB_ERROR_BOUNDARY,
                widgetType: "CROSS_SELL_M2_ITEM_RENDERER",
                isMROCart: String(isMROCart),
                restaurantId: String(restaurantId),
                ...errorEvents,
            });
        },
        [isMROCart, restaurantId],
    );

    const onPHNudgeImpression = useCallback(() => {
        impressionCartDeliverySpeedNudge({
            impressionEvent,
            cartId: localCart?.cart_id,
            addressId: localCart?.selectedAddress?.id,
            restaurantId: localCart?.restaurantId,
            source: NUDGE_CART_CATEGORY_TYPE.POCKET_HERO,
        });
    }, [impressionEvent, localCart?.cart_id, localCart?.restaurantId, localCart?.selectedAddress?.id]);

    const onImpressionMagicItemsFtue = useCallback(() => {
        if (localCart?.cart_id) {
            impressionMagicItemsFtue(impressionEvent, String(localCart.cart_id));
        }
    }, [impressionEvent, localCart?.cart_id]);

    const onImpressionMagicItemsTimer = useCallback(
        (nearExpiry: boolean) => {
            if (localCart?.cart_id) {
                impressionMagicItemsTimer(impressionEvent, {
                    cartId: String(localCart.cart_id),
                    nearExpiry,
                    timerShown,
                });
            }
        },
        [impressionEvent, localCart?.cart_id, timerShown],
    );

    const onImpressionMagicItemsEmpty = useCallback(
        (savingsText?: string) => {
            if (localCart?.cart_id) {
                impressionMagicItemsEmpty(impressionEvent, String(localCart.cart_id), savingsText);
            }
        },
        [impressionEvent, localCart?.cart_id],
    );

    // Navigate to menu callback for magic items unlock popup
    // Reuses the same goToMenu callback as the "+ Add Items" button for consistent UX
    const handleExploreMenuClick = useCallback(() => {
        goToMenu?.(restaurantId);
    }, [goToMenu, restaurantId]);

    return {
        isPartyDeals,
        timerShown,
        onError,
        onPHNudgeImpression,
        onImpressionMagicItemsFtue,
        onImpressionMagicItemsTimer,
        onImpressionMagicItemsEmpty,
        handleExploreMenuClick,
    };
};
