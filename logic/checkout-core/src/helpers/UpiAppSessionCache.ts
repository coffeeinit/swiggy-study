import { isAndroidPlatform, Storage } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { PaymentOfferLinkingNRTypes } from "@checkout-core/constants/PORLinking";
import { buildNRErrorExtra, recordNREventInstrumentLinking } from "@checkout-core/helpers/FeatureNRHelpers";
import {
    POR_AVAILABLE_UPI_APP_LIST_SESSION_STORE,
    UPI_CLIENT_ELIGIBILITY_TIMEOUT_MS,
} from "@checkout-core/constants/StorageKeys";
import { getBridgeSdk } from "@checkout-core/utils/BridgeSdk";
import { GlobalHeaderState } from "@checkout-core/utils/Headers";
import { SwgyHeaderKeysList } from "@swiggy-private/checkout-types";
import { waitForMs } from "@checkout-core/helpers/Common";

const isAndroid = (): boolean => isAndroidPlatform(GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "");

/** Read the stored UPI app list from the session store */
const readStoredUpiApps = (): string[] | null => {
    const stored = Storage.getItem<string[]>(POR_AVAILABLE_UPI_APP_LIST_SESSION_STORE, []);
    return !isEmpty(stored) ? stored : null;
};

/** Android returns every installed UPI app in one call, so the list is stored once. */
async function fetchAndroidUpiApps(): Promise<string[]> {
    const data = await Promise.race([
        getBridgeSdk().allUpiIntentAvailableMethods({ methods: [] }),
        waitForMs(UPI_CLIENT_ELIGIBILITY_TIMEOUT_MS, true),
    ]);
    if (!isEmpty(data) && !isEmpty(data?.upiAppsDetails) && Array.isArray(data?.upiAppsDetails)) {
        return data?.upiAppsDetails.map((app) => app.packageName).filter((packageName) => !isEmpty(packageName)) || [];
    }
    return [];
}

/**
 * `useCache` is only for the cart prefetch. Offer selection passes false so a newly
 * installed or removed app is not decided from the list cached at cart mount.
 */
export async function ensureAndroidUpiApps(useCache = true): Promise<string[]> {
    if (useCache) {
        const stored = readStoredUpiApps();
        if (!isEmpty(stored)) {
            return stored;
        }
    }

    try {
        const fetchedAndroidUPIPackageNames = await fetchAndroidUpiApps();
        Storage.setItem(POR_AVAILABLE_UPI_APP_LIST_SESSION_STORE, fetchedAndroidUPIPackageNames);
        return fetchedAndroidUPIPackageNames;
    } catch (err) {
        recordNREventInstrumentLinking({
            type: PaymentOfferLinkingNRTypes.ERROR_FETCHING_ANDROID_UPI_APPS,
            useCache: String(useCache),
            ...buildNRErrorExtra(err),
        });
        return [];
    }
}

/** Call once when the food cart or MRO cart mounts. Skips the bridge when the session list is already stored. */
export function prefetchAvailableUPIAppsAndSessionStore(): void {
    if (!isAndroid()) {
        return;
    }

    try {
        ensureAndroidUpiApps();
    } catch (_) {
        // no-op
    }
}
