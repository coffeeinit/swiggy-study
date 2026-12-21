import { GlobalHeaderState, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";
import { LocalStorage } from "@swiggy-private/core-ui";

import { CROSS_SELL_INTRO_LOTTIE_PLAYED_RESTAURANTS_KEY } from "@cart-client/constants/StorageKeys";

interface PlayedRestaurantRecord {
    sessionMarker: string;
    playedRestaurantId: string;
}

const getSessionMarker = (): string => GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid) || "";

export const hasLottiePlayedForRestaurant = (restaurantId: string): boolean => {
    const record = LocalStorage.getItem<PlayedRestaurantRecord>(CROSS_SELL_INTRO_LOTTIE_PLAYED_RESTAURANTS_KEY);
    return (
        Boolean(getSessionMarker()) &&
        record?.sessionMarker === getSessionMarker() &&
        record?.playedRestaurantId === restaurantId
    );
};

export const markLottiePlayedForRestaurant = (restaurantId: string): void => {
    const sessionMarker = getSessionMarker();
    if (!sessionMarker) {
        return;
    }
    LocalStorage.setItem(CROSS_SELL_INTRO_LOTTIE_PLAYED_RESTAURANTS_KEY, {
        sessionMarker,
        playedRestaurantId: restaurantId,
    });
};
