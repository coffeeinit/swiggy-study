import type { LexusThemePresentationInfo, ReviewedCart } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

/** Reads `discount_message_v2.lexus_theme_presentation_info` from cart response. */
export function getSavingsPillPresentationInfo(
    cartResponse?: ReviewedCart | null,
): LexusThemePresentationInfo | null {
    const presentationInfo = cartResponse?.data?.discount_message_v2?.lexus_theme_presentation_info;

    if (isEmpty(presentationInfo)) {
        return null;
    }

    return presentationInfo;
}

export function hasSavingsPillLottie(presentationInfo: LexusThemePresentationInfo): boolean {
    return !isEmpty(presentationInfo.lottie);
}

export function hasSavingsPillStaticContent(presentationInfo: LexusThemePresentationInfo): boolean {
    return !isEmpty(presentationInfo.saving_message) || !isEmpty(presentationInfo.icon);
}
