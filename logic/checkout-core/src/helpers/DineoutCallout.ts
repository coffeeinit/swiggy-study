import { isEmpty } from "@swiggy-private/js-utils";
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types";

export interface ICalloutLeftSubText {
    leftSubText: string;
    leftSubTextStyles: {
        variant: keyof ITypography;
        color: keyof IColors;
    };
}

/**
 * Maps a ticket presentation callout to the leftSubText bill-entry fields
 * shared by the dineout cart and payment success bill details.
 */
export const getCalloutLeftSubText = (
    callout?: { body?: string; color?: string; enabled?: boolean },
): ICalloutLeftSubText | undefined => {
    const calloutBody = callout?.enabled === true ? callout?.body : undefined;
    if (isEmpty(calloutBody)) {
        return undefined;
    }
    return {
        leftSubText: calloutBody,
        leftSubTextStyles: {
            variant: "V2.overline.neutral.regular",
            color: (callout?.color as keyof IColors) || "positive",
        },
    };
};
