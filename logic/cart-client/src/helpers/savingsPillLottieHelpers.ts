import { safeJsonParse } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { getFormattedNumber } from "@swiggy-private/super-ui";
import type { ReviewedCart } from "@swiggy-private/cart-types";

export const SAVINGS_PILL_LOTTIE_PLACEHOLDER = "SAVINGS_AMOUNT";

const AMOUNT_LAYER_NAME = "amount";

type LottieTextKeyframe = {
    s?: {
        t?: string;
    };
};

type LottieTextLayer = {
    nm?: string;
    ty?: number;
    t?: {
        d?: {
            k?: LottieTextKeyframe[];
        };
    };
};

const isTextLayer = (layer: LottieTextLayer) => layer.ty === 5;

export function getSavingsPillAmount(cartResponse?: ReviewedCart | null): number {
    const savingsBannerData = cartResponse?.data?.discount_message_v2;

    if (isEmpty(savingsBannerData)) {
        return 0;
    }

    const totalDiscount = savingsBannerData?.message_details?.total_discount;

    if (totalDiscount !== undefined && totalDiscount !== null) {
        return totalDiscount;
    }

    return 0;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function modifySavingsPillLottieText(lottieData: any, totalSavings: number): any {
    if (!lottieData?.layers) {
        return lottieData;
    }

    const clonedData = safeJsonParse(JSON.stringify(lottieData), lottieData);
    const savingsText = `₹${getFormattedNumber(totalSavings)}`;

    clonedData.layers.forEach((layer: LottieTextLayer) => {
        if (!isTextLayer(layer) || !layer.t?.d?.k) {
            return;
        }

        layer.t.d.k.forEach((keyframe: LottieTextKeyframe) => {
            const text = keyframe.s?.t;

            if (!text?.includes(SAVINGS_PILL_LOTTIE_PLACEHOLDER)) {
                return;
            }

            if (layer.nm === AMOUNT_LAYER_NAME || text === SAVINGS_PILL_LOTTIE_PLACEHOLDER) {
                keyframe.s!.t = savingsText;
                return;
            }

            keyframe.s!.t = text.replace(SAVINGS_PILL_LOTTIE_PLACEHOLDER, String(totalSavings));
        });
    });

    return clonedData;
}

export async function fetchAndModifySavingsPillLottie(
    lottieUrl: string,
    totalSavings: number,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any | null> {
    if (isEmpty(lottieUrl) || totalSavings <= 0) {
        return null;
    }

    const response = await fetch(lottieUrl);

    if (!response.ok) {
        return null;
    }

    const data = await response.json();

    return modifySavingsPillLottieText(data, totalSavings);
}
