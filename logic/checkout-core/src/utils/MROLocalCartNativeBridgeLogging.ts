import { NativeRequestType } from "@swiggy-private/native-bridge";

import { isMROFlow } from "@checkout-core/helpers/MROCart";

const MRO_LOCAL_CART_NATIVE_BRIDGE_TYPES = new Set<NativeRequestType>([
    NativeRequestType.GET_LOCAL_CART,
    NativeRequestType.UPDATE_LOCAL_CART,
]);

export function isMROLocalCartNativeBridgeRequest(type: NativeRequestType): boolean {
    return MRO_LOCAL_CART_NATIVE_BRIDGE_TYPES.has(type) && isMROFlow();
}

// Must not throw: native-bridge runs all request interceptors inside one try/catch, so an error here
// would drop this request's NR event and skip the interceptors registered after it.
export function getNativeBridgePayloadSizeInBytes(payload: unknown): number | undefined {
    try {
        return new TextEncoder().encode(JSON.stringify(payload)).length;
    } catch {
        return undefined;
    }
}
