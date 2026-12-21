/* eslint-disable @typescript-eslint/naming-convention */

export enum CartBannerAssetType {
    IMAGE = "IMAGE",
    LOTTIE = "LOTTIE",
}

export enum CartBannerCtaType {
    DEEPLINK = "DEEPLINK",
}

export interface ICartBannerAsset {
    type: CartBannerAssetType;
    /** width / height of the asset, used to reserve space before it paints */
    aspect_ratio: number;
    /** cloudinary path of the image or of the lottie json */
    link: string;
}

export interface ICartBannerCta {
    type: CartBannerCtaType;
    link: string;
}

export interface ICartBannerFrequencyCappingConfig {
    /** localStorage key the counters are persisted under, owned by the backend */
    key: string;
    lifetimeMaxCount: number;
    counterResetInDays: number;
    counterMaxCount: number;
}

/**
 * Sent per banner inside `rendering_details[].meta`, so the entry's position in the
 * array decides where the banner renders.
 */
export interface ICartBannerData {
    frequency_capping_configuration_data?: ICartBannerFrequencyCappingConfig;
    banner_data?: {
        assets?: ICartBannerAsset[];
        ctas?: ICartBannerCta[];
    };
}
