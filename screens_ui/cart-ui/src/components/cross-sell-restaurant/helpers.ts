import { getCloudinaryRawUrl, isEmpty, TEAM_LINE } from "@swiggy-private/js-utils";

import { CrossSellRestaurantText } from "./types";
import { FALLBACK_CROSS_SELL_RESTAURANT_INTRO_LOTTIE_URL } from "./constants";

const DEFAULT_INTRO_LOTTIE_FINAL_FRAME = { initial: 135, final: 136 };

const parseFinalFrameFromUrl = (url: string): { initial: number; final: number } | undefined => {
    const params = new URLSearchParams(url.split("?")[1] ?? "");
    const initialParam = params.get("initial");
    const finalParam = params.get("final");
    // Missing params must fall back to the default frame, not coerce to 0 via Number(null).
    if (initialParam === null || finalParam === null) {
        return undefined;
    }
    const initial = Number(initialParam);
    const final = Number(finalParam);
    return Number.isFinite(initial) && Number.isFinite(final) ? { initial, final } : undefined;
};

export const getIntroLottieUrl = (lottieId?: string): string =>
    isEmpty(lottieId)
        ? getCloudinaryRawUrl(FALLBACK_CROSS_SELL_RESTAURANT_INTRO_LOTTIE_URL, {}, { teamLine: TEAM_LINE.PORTAL })
        : getCloudinaryRawUrl(lottieId, {}, { teamLine: TEAM_LINE.PORTAL }) ?? "";

// The asset's own URL carries its static frame range (e.g. "...intro.json?initial=135&final=136"),
// so a swapped lottie with a different timeline stays correct; the default covers URLs without params.
export const getIntroLottieFinalFrame = (lottieId?: string): { initial: number; final: number } =>
    parseFinalFrameFromUrl(isEmpty(lottieId) ? FALLBACK_CROSS_SELL_RESTAURANT_INTRO_LOTTIE_URL : lottieId) ??
    DEFAULT_INTRO_LOTTIE_FINAL_FRAME;

export const getAriaPriceText = (prices: CrossSellRestaurantText[]): string =>
    (prices[prices.length - 1]?.text ?? "").replace("₹", "").trim();
