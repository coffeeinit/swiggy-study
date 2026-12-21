import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

const EVENT_TYPE = NEWRELIC_TABLES.PL_CART_ITEM_EVENTS;

export enum PLCartItemNRState {
    ACTION_ABORTED = "action_aborted",
    RXID_MISMATCH = "rxid_mismatch",
    LOCAL_CART_SYNC_FALLBACK = "local_cart_sync_fallback",
    CUSTOMISE_MERGE_FALLBACK = "customise_merge_fallback",
    UNKNOWN_FOOTER_TYPE = "unknown_footer_type",
    UNKNOWN_GROUP_TYPE = "unknown_group_type",
    UPDATE_CART_SUCCESS = "update_cart_success",
    UPDATE_CART_FAILED = "update_cart_failed",
    CUSTOMISE_BRIDGE_COMPLETED = "customise_bridge_completed",
}

export enum PLCartItemUpdateAction {
    QUANTITY_CHANGE = "quantity_change",
    REMOVE = "remove",
    CUSTOMISE = "customise",
}

export enum PLCustomiseBridgeStatus {
    SUCCESS = "success",
    ERROR = "error",
    EMPTY_RESPONSE = "empty_response",
}

export function recordPLCartItemEvent(state: PLCartItemNRState, meta?: Record<string, string>): void {
    recordNREvent({
        eventType: EVENT_TYPE,
        state,
        ...meta,
    });
}
