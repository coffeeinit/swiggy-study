export interface SliderButtonRef {
    resetSliderButton: () => Promise<void>;
}

/**
 * Layout/behaviour family for the turbo widget. `DEFAULT` is the existing turbo surface and must
 * stay a no-op passthrough; every new opt-in surface gets its own member instead of a new boolean.
 */
export enum TurboPaymentVariant {
    DEFAULT = "DEFAULT",
    QUICK_CHECKOUT = "QUICK_CHECKOUT",
}
