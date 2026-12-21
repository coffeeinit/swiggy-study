import { AnalyticsContextValue } from "@swiggy-private/checkout-core";
import { LexusThemePresentationInfo } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

import { IMPRESSION_ACTIONS, SCREEN_NAME } from "../constants";

export interface ImpressionSavingCroutonParams {
    headerString: string;
    category?: string;
}

export const impressionSavingCrouton = (
    impressionEvent: AnalyticsContextValue["impressionEvent"],
    { headerString, category }: ImpressionSavingCroutonParams,
): void => {
    const context: Record<string, string> = {
        headerString,
    };

    if (!isEmpty(category)) {
        context.Category = category;
    }

    impressionEvent({
        category: SCREEN_NAME.CHECKOUT,
        action: IMPRESSION_ACTIONS.IMPRESSION_SAVING_CROUTON,
        context: JSON.stringify(context),
    });
};

export const buildImpressionSavingCroutonParamsFromPresentation = (
    presentationInfo: LexusThemePresentationInfo,
): ImpressionSavingCroutonParams | null => {
    if (isEmpty(presentationInfo.saving_message)) {
        return null;
    }

    return {
        headerString: presentationInfo.saving_message,
        category: presentationInfo.savings_category,
    };
};
