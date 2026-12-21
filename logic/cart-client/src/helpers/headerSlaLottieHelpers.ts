import { safeJsonParse } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

export const HEADER_SLA_LOTTIE_ETA_PLACEHOLDER = "DELIVERY_ETA";

type LottieTextKeyframe = {
    s?: {
        t?: string;
    };
};

type LottieTextLayer = {
    ty?: number;
    t?: {
        d?: {
            k?: LottieTextKeyframe[];
        };
    };
};

type LottieAsset = {
    layers?: LottieTextLayer[];
};

const replacePlaceholderInLayers = (layers: LottieTextLayer[] | undefined, slaText: string) => {
    layers?.forEach((layer) => {
        if (layer.ty !== 5 || !layer.t?.d?.k) {
            return;
        }

        layer.t.d.k.forEach((keyframe) => {
            const text = keyframe.s?.t;
            if (!text?.includes(HEADER_SLA_LOTTIE_ETA_PLACEHOLDER)) {
                return;
            }

            keyframe.s!.t = text.replace(HEADER_SLA_LOTTIE_ETA_PLACEHOLDER, slaText);
        });
    });
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function modifyHeaderSlaLottieText(lottieData: any, slaText: string): any {
    if (!lottieData || isEmpty(slaText)) {
        return lottieData;
    }

    const clonedData = safeJsonParse(JSON.stringify(lottieData), lottieData);
    replacePlaceholderInLayers(clonedData.layers, slaText);
    clonedData.assets?.forEach((asset: LottieAsset) => replacePlaceholderInLayers(asset.layers, slaText));

    return clonedData;
}

export async function fetchAndModifyHeaderSlaLottie(
    lottieUrl: string,
    slaText: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any | null> {
    if (isEmpty(lottieUrl) || isEmpty(slaText)) {
        return null;
    }

    const response = await fetch(lottieUrl);

    if (!response.ok) {
        return null;
    }

    const data = await response.json();

    return modifyHeaderSlaLottieText(data, slaText);
}
