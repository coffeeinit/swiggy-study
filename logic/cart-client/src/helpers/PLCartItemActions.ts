/* eslint-disable @typescript-eslint/naming-convention */
// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import {
    getMROChildCartRestaurantId,
    hasNonRewardTypeOrNoFreebieTypeItem,
    normaliseId,
} from "@cart-client/helpers/MROFoodCart";
import { getPLCartItemDetails } from "@cart-client/helpers/PLCartItemDetails";
import { PLCartItemNRState, recordPLCartItemEvent } from "@cart-client/helpers/PLCartItemNREvents";

// types
import {
    ApiMenuCartItem,
    MROChildLocalCart,
    MRONativeLocalCart,
    NativeLocalCart,
    PLCartItemContentGroup,
    PLCartItemDetails,
    PLRegularCartItem,
    ReviewedCartApiResponse,
} from "@swiggy-private/cart-types";

const isPLRegularItem = (item: unknown): item is PLRegularCartItem =>
    (item as PLRegularCartItem | null)?.type === "ITEM";

export const getPLRegularCartItems = (details: PLCartItemDetails[]): PLRegularCartItem[] => {
    const items: PLRegularCartItem[] = [];
    (details ?? []).forEach((section) => {
        ((section?.content ?? []) as PLCartItemContentGroup[]).forEach((group) => {
            (group?.items ?? []).forEach((item) => {
                if (isPLRegularItem(item)) {
                    items.push(item);
                }
            });
        });
    });
    return items;
};

export const findPLItemByUuid = (details: PLCartItemDetails[], uuid?: string): PLRegularCartItem | undefined => {
    if (isEmpty(uuid)) {
        return;
    }
    return getPLRegularCartItems(details).find((item) => item.uuid === uuid);
};

const getValidPLRegularItems = (
    details: PLCartItemDetails[],
    { requireUuid = false }: { requireUuid?: boolean } = {},
): PLRegularCartItem[] | null => {
    const items = getPLRegularCartItems(details);
    if (isEmpty(items)) {
        return null;
    }

    const hasInvalidItem = items.some((item) => isEmpty(item.localCartParams) || (requireUuid && isEmpty(item.uuid)));
    return hasInvalidItem ? null : items;
};

export const buildCartItemsFromPLDetails = (
    details: PLCartItemDetails[],
    targetUuid: string,
    newQuantity: number,
): ApiMenuCartItem[] | null => {
    const items = getValidPLRegularItems(details, { requireUuid: true });
    const targetExists = items?.some((item) => item.uuid === targetUuid) ?? false;
    if (!items || !targetExists) {
        return null;
    }

    const cartItems: ApiMenuCartItem[] = [];
    items.forEach((item) => {
        const localCartParams = item.localCartParams as ApiMenuCartItem;
        if (item.uuid === targetUuid) {
            if (newQuantity > 0) {
                cartItems.push({ ...localCartParams, quantity: newQuantity });
            }
            return;
        }
        cartItems.push({ ...localCartParams });
    });

    // A list holding only steal-deal/magic items is not a real order — reward items are
    // server-computed, so treat it as an empty update (mirrors BAU getItemsListForCartUpdate).
    return hasNonRewardTypeOrNoFreebieTypeItem(cartItems) ? cartItems : [];
};

// Cake personalisation writes customer_request_messages on the targeted item only; no
// quantity changes, so no steal-deal guard is needed.
const getLocalCartItemIdentity = (item: ApiMenuCartItem): string =>
    JSON.stringify([item.menu_item_id, item.rewardType ?? null, item.addons ?? [], item.variants ?? []]);

export const buildCartItemsWithCakeMessage = (
    details: PLCartItemDetails[],
    targetUuid: string,
    messages: string[],
    existingCartItems?: ApiMenuCartItem[],
): ApiMenuCartItem[] | null => {
    const items = getValidPLRegularItems(details, { requireUuid: true });
    const targetExists = items?.some((item) => item.uuid === targetUuid) ?? false;
    if (!items || !targetExists) {
        return null;
    }

    const plCartItems = items.map((item) => {
        const localCartParams = { ...(item.localCartParams as ApiMenuCartItem) };
        if (item.uuid === targetUuid) {
            localCartParams.customer_request_messages = messages;
        }
        return localCartParams;
    });

    if (isEmpty(existingCartItems)) {
        return plCartItems;
    }

    const plIdentities = new Set(plCartItems.map(getLocalCartItemIdentity));
    const preservedItems = (existingCartItems ?? []).filter(
        (item) => !plIdentities.has(getLocalCartItemIdentity(item)),
    );
    return [...plCartItems, ...preservedItems];
};

export interface UpdatedLocalCartForItems {
    updatedLocalCart: NativeLocalCart | MRONativeLocalCart;
    shouldClearMROLocalCart: boolean;
}

interface GetUpdatedLocalCartForItemsParams {
    localCart: NativeLocalCart | MRONativeLocalCart | null;
    cartItems: ApiMenuCartItem[];
    isMRO: boolean;
    restaurantId?: string | number;
}

export const getUpdatedLocalCartForItems = ({
    localCart,
    cartItems,
    isMRO,
    restaurantId,
}: GetUpdatedLocalCartForItemsParams): UpdatedLocalCartForItems => {
    if (!isMRO || isEmpty(restaurantId)) {
        return { updatedLocalCart: { ...localCart, cartItems }, shouldClearMROLocalCart: false };
    }

    const mroLocalCart = localCart as MRONativeLocalCart;
    const normalisedRxId = normaliseId(restaurantId);
    const updatedChildCarts = mroLocalCart.child_carts?.reduce<MROChildLocalCart[]>((acc, child) => {
        if (normaliseId(getMROChildCartRestaurantId(child)) !== normalisedRxId) {
            acc.push(child);
        } else if (!isEmpty(cartItems) && hasNonRewardTypeOrNoFreebieTypeItem(cartItems)) {
            acc.push({ ...child, cartItems });
        }
        return acc;
    }, []);

    return {
        updatedLocalCart: { ...mroLocalCart, child_carts: updatedChildCarts },
        shouldClearMROLocalCart: isEmpty(updatedChildCarts),
    };
};

export const getPLCartItemsForLocalCartSync = (details: PLCartItemDetails[]): ApiMenuCartItem[] | null => {
    const items = getValidPLRegularItems(details);
    if (!items) {
        return null;
    }

    return items.map((item) => ({ ...(item.localCartParams as ApiMenuCartItem) }));
};

export const getPLSyncedCartMenuItems = (
    data?: ReviewedCartApiResponse | null,
    restaurantId?: string | number,
): ApiMenuCartItem[] | null => {
    const details = getPLCartItemDetails(data, restaurantId);
    if (isEmpty(details)) {
        return null;
    }

    const cartItems = getPLCartItemsForLocalCartSync(details);
    if (isEmpty(cartItems)) {
        recordPLCartItemEvent(PLCartItemNRState.LOCAL_CART_SYNC_FALLBACK, {
            reason: "missing_local_cart_params",
            ...(isEmpty(restaurantId) ? {} : { restaurantId: String(restaurantId) }),
        });
    }
    return cartItems;
};

export interface PLItemCustomisation {
    addons?: ApiMenuCartItem["addons"];
    variants?: ApiMenuCartItem["variants"];
}

const isSamePLCartItem = (item: ApiMenuCartItem, other: ApiMenuCartItem): boolean => {
    if (item.menu_item_id !== other.menu_item_id || item.rewardType !== other.rewardType) {
        return false;
    }

    const itemAddons = item.addons ?? [];
    const otherAddons = other.addons ?? [];
    const itemVariants = item.variants ?? [];
    const otherVariants = other.variants ?? [];
    if (itemAddons.length !== otherAddons.length || itemVariants.length !== otherVariants.length) {
        return false;
    }

    const addonChoiceIds = new Set(itemAddons.map((addon) => String(addon.choice_id)));
    const variantIds = new Set(itemVariants.map((variant) => String(variant.variation_id)));
    return (
        otherAddons.every((addon) => addonChoiceIds.has(String(addon.choice_id))) &&
        otherVariants.every((variant) => variantIds.has(String(variant.variation_id)))
    );
};

interface MergePLCustomisedCartItemsParams {
    details: PLCartItemDetails[];
    targetUuid: string;
    customisation: PLItemCustomisation;
    addNewItem: boolean;
}

export const mergePLCustomisedCartItems = ({
    details,
    targetUuid,
    customisation,
    addNewItem,
}: MergePLCustomisedCartItemsParams): ApiMenuCartItem[] | null => {
    const items = getValidPLRegularItems(details, { requireUuid: true });
    const target = items?.find((item) => item.uuid === targetUuid);
    if (!items || !target) {
        recordPLCartItemEvent(PLCartItemNRState.CUSTOMISE_MERGE_FALLBACK, {
            reason: items ? "target_item_not_found" : "invalid_pl_items",
        });
        return null;
    }

    const targetParams = target.localCartParams as ApiMenuCartItem;

    if (addNewItem) {
        const newItem: ApiMenuCartItem = {
            ...targetParams,
            addons: customisation.addons ?? [],
            variants: customisation.variants ?? [],
            quantity: 1,
            customer_request_messages: [],
        };
        const cartItems = items.map((item) => ({ ...(item.localCartParams as ApiMenuCartItem) }));
        const existingItem = cartItems.find((cartItem) => isSamePLCartItem(cartItem, newItem));
        if (existingItem) {
            existingItem.quantity = (existingItem.quantity ?? 0) + 1;
            return cartItems;
        }
        return [...cartItems, newItem];
    }

    const updatedItem: ApiMenuCartItem = {
        ...targetParams,
        addons: customisation.addons ?? [],
        variants: customisation.variants ?? [],
    };
    const cartItems: ApiMenuCartItem[] = [];
    let mergedIntoExisting = false;
    items.forEach((item) => {
        if (item.uuid === targetUuid) {
            return;
        }
        const params = { ...(item.localCartParams as ApiMenuCartItem) };
        if (!mergedIntoExisting && isSamePLCartItem(params, updatedItem)) {
            params.quantity = (params.quantity ?? 0) + (updatedItem.quantity ?? 0);
            mergedIntoExisting = true;
        }
        cartItems.push(params);
    });
    if (!mergedIntoExisting) {
        const targetIndex = items.findIndex((item) => item.uuid === targetUuid);
        cartItems.splice(targetIndex, 0, updatedItem);
    }
    return cartItems;
};
