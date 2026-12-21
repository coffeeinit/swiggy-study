// deps
import { useCallback, useEffect } from "react";

// internal-deps
import { SwgyHeaderKeysList } from "@swiggy-private/checkout-types";
import { GlobalHeaderState } from "@checkout-core/utils/Headers";
import { isAndroidPlatform } from "@checkout-core/helpers/getSwiggyHeaders";
import { recordNREvent } from "@checkout-core/newrelic";
import { NEWRELIC_TABLES } from "@checkout-core/constants/NewRelicTables";

/**
 * Wires the native Android hardware-back into a custom handler and keeps the
 * `custom_back` URL flag in sync. Returns a cleanup fn that removes the flag.
 *
 * Lives here (not in cart/payment clients) so any surface that needs native
 * back handling can reuse it without pulling in payment-client.
 */
export const useNativeCustomBackHandling = (onBack: () => void): VoidFunction => {
    const platform = (GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "").toLowerCase();
    const isAndroid = isAndroidPlatform(platform);

    const removeCustomBack = useCallback(() => {
        if (isAndroid) {
            const revert = new URL(window.location.href);
            revert.searchParams.delete("custom_back");
            history.replaceState({ ...history.state }, "", revert.toString());
        }
    }, [isAndroid]);

    useEffect(() => {
        if (isAndroid) {
            const url = new URL(window.location.href);
            url.searchParams.set("custom_back", "true");
            history.replaceState({ ...history.state }, "", url.toString());
        }
    }, [isAndroid]);

    useEffect(() => {
        return () => {
            if (isAndroid) {
                removeCustomBack();
            }
        };
    }, [isAndroid, removeCustomBack]);

    useEffect(() => {
        if (typeof window !== "undefined" && isAndroid) {
            const previousHandleHardwareBack = window.handleHardwareBack;

            window.handleHardwareBack = (): void => {
                recordNREvent({
                    eventType: NEWRELIC_TABLES.NATIVE_CUSTOM_BACK_HANDLING,
                });
                onBack();
            };

            return () => {
                // Restore the prior handler, falling back to a noop (matching the
                // original payment-client hook). If nothing assigned the global before
                // this effect ran, `previousHandleHardwareBack` is undefined; native
                // firing window.handleHardwareBack() after unmount would then throw.
                window.handleHardwareBack = previousHandleHardwareBack ?? ((): void => undefined);
            };
        }

        return undefined;
    }, [onBack, isAndroid]);

    return removeCustomBack;
};
