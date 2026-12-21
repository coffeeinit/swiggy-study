import { captureError, LocalStorage } from "@swiggy-private/core-ui";
import { CartRestoreAttribution } from "@checkout-core/interfaces/CartRestoreAttribution";

// Kept in localStorage, not sessionStorage: in the apps the cart opens in a new webview.
const CART_RESTORE_ATTRIBUTION_STORAGE_KEY = "FOOD_CART_RESTORE_ATTRIBUTION";
const CART_RESTORE_ATTRIBUTION_LIFETIME_MS = 2 * 60 * 60 * 1000;
const MCP_REFERRER_ID = "mcp";
const ANALYTICS_KEYS = { REFERRER_ID: "referrer_id", TENANT_ID: "tenant_id" } as const;

const nonEmpty = (value: string | null): string | undefined => value?.trim() || undefined;

const isCartRestoreAttribution = (value: unknown): value is CartRestoreAttribution => {
    const attribution = value as Partial<CartRestoreAttribution> | null | undefined;
    return (
        typeof attribution?.referrerId === "string" &&
        typeof attribution.expiresAt === "number" &&
        (attribution.tenantId === undefined || typeof attribution.tenantId === "string")
    );
};

/**
 * Starts attribution from the cart-from-chat page's query. Only the assistant links to that page,
 * so `referrerId` falls back to `mcp` when the app drops the link's params (Android today).
 */
export const saveCartRestoreAttribution = (search: string): void => {
    const params = new URLSearchParams(search);
    LocalStorage.setItem<CartRestoreAttribution>(CART_RESTORE_ATTRIBUTION_STORAGE_KEY, {
        referrerId: nonEmpty(params.get("referrerId")) ?? MCP_REFERRER_ID,
        tenantId: nonEmpty(params.get("tenantId")),
        expiresAt: Date.now() + CART_RESTORE_ATTRIBUTION_LIFETIME_MS,
    });
};

/** `referrer_id` and `tenant_id` of a live attribution, or {} when there is none. */
export const getCartRestoreAttributionParams = (): Record<string, string> => {
    try {
        const attribution = LocalStorage.getItem<unknown>(CART_RESTORE_ATTRIBUTION_STORAGE_KEY);
        if (attribution == null) {
            return {};
        }
        if (!isCartRestoreAttribution(attribution) || Date.now() >= attribution.expiresAt) {
            LocalStorage.removeItem(CART_RESTORE_ATTRIBUTION_STORAGE_KEY);
            return {};
        }
        const { referrerId, tenantId } = attribution;
        return tenantId
            ? { [ANALYTICS_KEYS.REFERRER_ID]: referrerId, [ANALYTICS_KEYS.TENANT_ID]: tenantId }
            : { [ANALYTICS_KEYS.REFERRER_ID]: referrerId };
    } catch (err) {
        captureError(err);
        return {};
    }
};
