import type { TurboPaymentMethodResolution } from "@swiggy-private/payment-client";

export interface TurboPaymentFooterResolutionInput {
    shouldRenderTurboPayment: boolean;
    delayTurboPaymentWidget: boolean;
    isTurboPaymentMode: boolean;
    backgroundRefreshInProgress?: boolean;
}

/**
 * Footer-owned turbo method resolution: hold the last method only during background refresh;
 * reset for shimmer and non-turbo states. Returns null when the turbo widget is active (no reset).
 */
export function getTurboPaymentFooterResolutionUpdate(
    input: TurboPaymentFooterResolutionInput,
): TurboPaymentMethodResolution | null {
    const { shouldRenderTurboPayment, delayTurboPaymentWidget, isTurboPaymentMode, backgroundRefreshInProgress } =
        input;

    if (shouldRenderTurboPayment && !delayTurboPaymentWidget) {
        return null;
    }

    const isPausedForRefresh = isTurboPaymentMode && Boolean(backgroundRefreshInProgress);

    return { isResolving: isPausedForRefresh, paymentMethod: null };
}
