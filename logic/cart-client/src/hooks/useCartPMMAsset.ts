import { useEffect, useMemo, useState } from "react";

// internal-deps
import { getCloudinaryUrl, isEmpty, TEAM_LINE } from "@swiggy-private/js-utils";
import { captureError, fetchLottie } from "@swiggy-private/core-ui";
import { CartBannerAssetType, ICartBannerAsset } from "@swiggy-private/cart-types";

export interface CartPMMAssetState {
    /** true only once the image has decoded or the lottie json has been fetched */
    isAssetReady: boolean;
    isLottie: boolean;
    imageUrl: string;
    lottieData: unknown;
}

/**
 * Resolves the banner asset ahead of paint so the widget can be dropped entirely when the
 * image or lottie is unavailable, instead of leaving a blank gap in the cart.
 */
export const useCartPMMAsset = (asset?: ICartBannerAsset): CartPMMAssetState => {
    const [lottieData, setLottieData] = useState<unknown>(null);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [hasFailed, setHasFailed] = useState(false);

    const link = asset?.link || "";
    const isLottie = asset?.type === CartBannerAssetType.LOTTIE;

    const imageUrl = useMemo(
        () => (isLottie || isEmpty(link) ? "" : getCloudinaryUrl(link, {}, { teamLine: TEAM_LINE.PORTAL }) || ""),
        [isLottie, link],
    );

    // Clear any previously resolved asset when the backend swaps the banner.
    useEffect(() => {
        setLottieData(null);
        setIsImageLoaded(false);
        setHasFailed(false);
    }, [link, isLottie]);

    // `fetchLottie` builds the raw cloudinary url and flips the failure flag on a bad json.
    useEffect(() => {
        if (!isLottie || isEmpty(link)) return;

        fetchLottie({ lottieId: link, setLottieData, setLottieFailed: setHasFailed });
    }, [isLottie, link]);

    useEffect(() => {
        if (isEmpty(imageUrl)) return;

        const preloader = new window.Image();
        preloader.onload = () => setIsImageLoaded(true);
        preloader.onerror = () => {
            captureError(new Error(`Cart PMM banner image failed to load: ${imageUrl}`));
            setHasFailed(true);
        };
        preloader.src = imageUrl;
    }, [imageUrl]);

    let isAssetReady = false;
    if (!hasFailed && !isEmpty(link)) {
        if (isLottie) {
            isAssetReady = !isEmpty(lottieData);
        } else {
            isAssetReady = isImageLoaded && !isEmpty(imageUrl);
        }
    }

    return { isAssetReady, isLottie, imageUrl, lottieData };
};
