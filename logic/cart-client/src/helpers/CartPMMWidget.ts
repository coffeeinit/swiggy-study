// internal-deps
import { isEmpty } from "@swiggy-private/js-utils";
import { ICartBannerAsset, ICartBannerData, RenderingDetails } from "@swiggy-private/cart-types";

// hooks
import { FrequencyCappingConfig } from "@cart-client/hooks/useFrequencyCappingCounter";
import { MRO_CART_PMM_BANNER_COUNTER_KEY } from "@cart-client/constants/MROConstants";

/**
 * Banner content travels inside its own `CART_PMM_WIDGET_BANNER` rendering detail, so the
 * entry's position in `rendering_details` is what decides where the banner renders. The same
 * entry shape is used by the BAU food cart and the MRO food cart.
 */
export const getCartPMMBannerData = (widgetData?: RenderingDetails): ICartBannerData | undefined =>
    widgetData?.meta?.cart_banner_data;

export const getCartPMMAsset = (bannerData?: ICartBannerData): ICartBannerAsset | undefined =>
    bannerData?.banner_data?.assets?.[0];

export const getCartPMMCtaLink = (bannerData?: ICartBannerData): string =>
    bannerData?.banner_data?.ctas?.[0]?.link || "";

/**
 * Adapts the backend capping block to `useFrequencyCappingCounter`. Returns undefined when the
 * backend sent no storage key, which keeps the banner hidden rather than showing it uncapped.
 */
export const getCartPMMFrequencyCappingConfig = (
    bannerData?: ICartBannerData,
): FrequencyCappingConfig | undefined => {
    const config = bannerData?.frequency_capping_configuration_data;

    if (isEmpty(config?.key)) {
        return undefined;
    }

    return {
        cappingKey: config?.key ?? MRO_CART_PMM_BANNER_COUNTER_KEY,
        counterMaxCount: config?.counterMaxCount ?? 0,
        counterResetInDays: config?.counterResetInDays ?? 0,
        lifetimeMaxCount: config?.lifetimeMaxCount ?? 0,
    };
};
