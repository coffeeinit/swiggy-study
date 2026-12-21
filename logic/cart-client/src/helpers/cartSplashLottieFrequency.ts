import type { ReviewedCart } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

import { getRestaurantId } from "@cart-client/helpers/Cart";
import { buildRXListIdentifierForMROCart } from "@cart-client/helpers/MROFoodCart";
import type { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";

/** localStorage key for savings pill lottie — one play per RX per session. */
export const SAVINGS_PILL_LOTTIE_FREQUENCY_KEY = "savings_pill_lottie";

export const HEADER_SLA_LOTTIE_FREQUENCY_KEY = "header_sla_lottie";

export const SAVINGS_PILL_LOTTIE_PLAYED_EVENT = "savings-pill-lottie-played";

export function shouldPlayHeaderSlaLottie(shouldShowLottie: boolean, isSavingsLottiePending: boolean): boolean {
    return shouldShowLottie && !isSavingsLottiePending;
}

export function getCartSplashLottieFrequencyCappingKey(
    cartResponse?: ReviewedCart | null,
    isMROCart?: boolean,
): string | null {
    const sessionId = cartResponse?.sid;
    if (isEmpty(sessionId)) {
        return null;
    }

    const restaurantId = isMROCart
        ? buildRXListIdentifierForMROCart(cartResponse as MROReviewedCart)
        : getRestaurantId(cartResponse as ReviewedCart);

    if (isEmpty(restaurantId)) {
        return null;
    }

    return `${sessionId}-${restaurantId}`;
}

export function isCartSplashLottieFrequencyCapReached(
    localStorageKey: string,
    frequencyCappingKey: string | null,
): boolean {
    if (isEmpty(localStorageKey) || isEmpty(frequencyCappingKey)) {
        return true;
    }

    const storedKey = localStorage.getItem(localStorageKey);

    return !isEmpty(storedKey) && storedKey === frequencyCappingKey;
}

export function markCartSplashLottieFrequencyCapPlayed(localStorageKey: string, frequencyCappingKey: string): void {
    if (isEmpty(localStorageKey) || isEmpty(frequencyCappingKey)) {
        return;
    }

    localStorage.setItem(localStorageKey, frequencyCappingKey);
}
