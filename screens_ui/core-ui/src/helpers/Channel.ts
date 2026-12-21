import { MARKETPLACE_BUSINESS_LINE, SwgyHeaderKeysList, SwgyHeadersKeys } from "@swiggy-private/core-types";

import { isEmpty } from "./Utils";
import { LocalStorage } from "./LocalStorage";

enum SOURCE_CHANNEL {
    POP_SHELL_APP = "pop-shell-app",
    TOING_APP = "toing-app",
}

type HeaderMap = Record<string, string | undefined>;

/**
 * Same header snapshot {@link GlobalHeaderState} keeps in memory and mirrors to
 * `window.__headers__` / `auth_headers` on init and updateHeaders (checkout-core).
 */
const getSyncedSwiggyHeaders = (): HeaderMap => {
    if (typeof window !== "undefined" && !isEmpty(window.__headers__)) {
        return window.__headers__ as HeaderMap;
    }

    return LocalStorage.getItem<HeaderMap>("auth_headers") ?? {};
};

export const isToingAppFlow = (): boolean => {
    const headers = LocalStorage.getItem<{ [key in Partial<SwgyHeadersKeys>]: string }>("auth_headers");
    const xChannel = headers?.["x-channel"] ?? "";
    return xChannel === SOURCE_CHANNEL.TOING_APP;
};

/** Dineout checkout — `marketplaceBusinessLine` from synced Swiggy headers only. */
export const isDineoutCheckoutFlow = (): boolean => {
    const headers = getSyncedSwiggyHeaders();
    const businessLine = (headers.marketplacebusinessline ?? headers[SwgyHeaderKeysList.marketplaceBusinessLine] ?? "")
        .toString()
        .toLowerCase();
    return businessLine === MARKETPLACE_BUSINESS_LINE.DINEOUT;
};
