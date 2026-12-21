export const enum BOOLEAN_AS_STRING {
    TRUE = "true",
    FALSE = "false",
}

/** Free Cash opt-in action sent with the update cart payload (`free_cash_optin_action`). */
export enum OPTIN_ACTIONS {
    APPLY = "APPLY",
    REMOVE = "REMOVE",
}

export interface SavedPaymentInstruments {
    upiIntentList: string[];
    credPayEligible: boolean;
    // only iOS hence optional
    applePayEligible?: boolean;
    applePayCapabilities?: string;
}
