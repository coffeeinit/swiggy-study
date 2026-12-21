// deps
import { useCallback, useContext, useEffect, useMemo, useState } from "react";

// internal-deps
import { GroupOrderAnalyticsPayload } from "@swiggy-private/cart-types";
import {
    AnalyticsContext,
    GlobalHeaderState,
    SwgyHeaderKeysList,
    GroupOrderCartContext,
} from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

// analytics
import {
    clickGroupCartCheckoutcta,
    clickGroupCartItem,
    impressionGroupCartCheckoutcta,
    impressionGroupCartItem,
    impressionGroupCartRestaurantItem,
    impressionGroupCartPage,
} from "@cart-client/analytics/events";

// helpers
import { getMROSharedCartRestaurantIds } from "@cart-client/helpers/GroupCartOrder";

export interface GroupOrderAnalyticsProps {
    impressionGrpCartItem: (type: string, position: number, userId: string, itemIds?: string[]) => void;
    impressionGrpCartItemPerRestaurant: (
        type: string,
        position: number,
        userId: string,
        restaurantId: string,
        itemIds?: string[],
    ) => void;
    clickGrpCartItemEvent: (label: string) => void;
    impressionCheckoutCta: VoidFunction;
    clickCheckoutCtaEvent: VoidFunction;
}

const useGroupCartAnalytics = (groupCartId: string): GroupOrderAnalyticsProps => {
    const { state } = useContext(GroupOrderCartContext);
    const { data: groupCartData } = state;
    const [firstLoad, setFirstLoad] = useState(true);
    const { clickEvent, impressionEvent, screenViewEvent } = useContext(AnalyticsContext);

    const currentUserId = GlobalHeaderState.getHeader(SwgyHeaderKeysList.userId);

    const hostUserId = useMemo(() => {
        return groupCartData?.host_user_id;
    }, [groupCartData?.host_user_id]);

    const isHost = useMemo(() => currentUserId === hostUserId, [currentUserId, hostUserId]);

    // MRO shared carts have no top-level restaurant_details; rx_id comes from the member sections.
    const rxIds = useMemo(
        () => getMROSharedCartRestaurantIds(groupCartData?.shared_user_cart_map),
        [groupCartData?.shared_user_cart_map],
    );

    const analyticsPayload: GroupOrderAnalyticsPayload = useMemo(
        () => ({
            groupCartId,
            isInitiator: isHost,
            restId: groupCartData?.restaurant_details?.restaurant_id || rxIds.join(","),
            userId: currentUserId,
        }),
        [isHost, currentUserId, groupCartData?.restaurant_details?.restaurant_id, groupCartId, rxIds],
    );

    useEffect(() => {
        if (!isEmpty(analyticsPayload.restId) && firstLoad) {
            impressionGroupCartPage(screenViewEvent, { ...analyticsPayload, rxIds });
            setFirstLoad(false);
        }
    }, [analyticsPayload, firstLoad, groupCartId, rxIds, screenViewEvent, setFirstLoad]);

    const impressionGrpCartItem = useCallback(
        (type: string, position: number, userId: string, itemIds?: string[]) => {
            impressionGroupCartItem(impressionEvent, {
                ...analyticsPayload,
                type,
                position,
                userId,
                itemIds,
                rxIds,
            });
        },
        [analyticsPayload, impressionEvent, rxIds],
    );

    const impressionGrpCartItemPerRestaurant = useCallback(
        /* eslint-disable-next-line max-params */
        (type: string, position: number, userId: string, restaurantId: string, itemIds?: string[]) => {
            impressionGroupCartRestaurantItem(impressionEvent, {
                ...analyticsPayload,
                type,
                position,
                userId,
                restaurantId,
                itemIds,
            });
        },
        [analyticsPayload, impressionEvent],
    );

    const clickGrpCartItemEvent = useCallback(
        (label: string) => {
            clickGroupCartItem(clickEvent, label, { ...analyticsPayload, rxIds });
        },
        [analyticsPayload, clickEvent, rxIds],
    );

    const impressionCheckoutCta = useCallback(() => {
        impressionGroupCartCheckoutcta(impressionEvent, { ...analyticsPayload, rxIds });
    }, [analyticsPayload, impressionEvent, rxIds]);

    const clickCheckoutCtaEvent = useCallback(() => {
        clickGroupCartCheckoutcta(clickEvent, { ...analyticsPayload, rxIds });
    }, [analyticsPayload, clickEvent, rxIds]);

    return {
        impressionGrpCartItem,
        impressionGrpCartItemPerRestaurant,
        clickGrpCartItemEvent,
        impressionCheckoutCta,
        clickCheckoutCtaEvent,
    };
};

export default useGroupCartAnalytics;
