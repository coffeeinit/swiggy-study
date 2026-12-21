/* eslint-disable @typescript-eslint/naming-convention */
// types
import { MRONativeLocalCart, NativeLocalCart, OPTIN_ACTIONS } from "@swiggy-private/cart-types";

/**
 * Builds the local-cart payload for a Free Cash apply ("true") or remove ("false").
 * Writes only `is_free_cash_opted` in cart_saved_preferences; other preference keys are preserved.
 * `free_cash_optin_action` tells the backend which tap triggered the update cart call.
 */
export const buildFreeCashOptInPayload = (
    localCart: MRONativeLocalCart | NativeLocalCart | null | undefined,
    isOptedValue: string,
    action: OPTIN_ACTIONS,
): MRONativeLocalCart | NativeLocalCart => {
    return {
        ...localCart,
        free_cash_optin_action: action,
        cart_saved_preferences: {
            ...(localCart?.cart_saved_preferences ?? {}),
            is_free_cash_opted: isOptedValue,
        },
    } as MRONativeLocalCart | NativeLocalCart;
};
