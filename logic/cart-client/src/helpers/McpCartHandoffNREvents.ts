/**
 * Centralised MCP cart handoff (cart-from-chat page) New Relic events.
 *
 * All transient NR metrics for this flow live here so they can be removed in one shot once the
 * release is stable.
 */
import { FEATURE_NR_CALL_STATUS, NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";
import { Storage } from "@swiggy-private/core-ui";
import { BOOLEAN_AS_STRING } from "@swiggy-private/payment-types";

import { isMcpCartHandoffOnWeb } from "@cart-client/helpers/McpCartHandoff";
import {
    MCP_CART_HANDOFF_SURFACE,
    RecordMcpCartHandoffNREventArgs,
} from "@cart-client/interfaces/McpCartHandoff";

const LOGIN_ATTEMPT_STORAGE_KEY = "MCP_CART_HANDOFF_LOGIN_ATTEMPTED";
const MAX_ERROR_MESSAGE_LENGTH = 200;

export const toNRBoolean = (value: boolean): BOOLEAN_AS_STRING =>
    value ? BOOLEAN_AS_STRING.TRUE : BOOLEAN_AS_STRING.FALSE;

export const getLatencyMs = (startedAt: number): string => String(Date.now() - startedAt);

/** `errorName` and `errorMessage` for anything thrown. */
export const getNRErrorAttributes = (error: unknown): Record<string, string> => {
    if (error instanceof Error) {
        return { errorName: error.name, errorMessage: error.message.slice(0, MAX_ERROR_MESSAGE_LENGTH) };
    }
    let errorMessage: string;
    try {
        errorMessage = JSON.stringify(error) ?? String(error);
    } catch (e) {
        errorMessage = String(error);
    }
    return { errorName: typeof error, errorMessage: errorMessage.slice(0, MAX_ERROR_MESSAGE_LENGTH) };
};

export const recordMcpCartHandoffNREvent = ({
    state,
    status = FEATURE_NR_CALL_STATUS.SUCCESS,
    attributes = {},
    sendNow = false,
}: RecordMcpCartHandoffNREventArgs): void => {
    const surface = isMcpCartHandoffOnWeb() ? MCP_CART_HANDOFF_SURFACE.WEB : MCP_CART_HANDOFF_SURFACE.APP;
    recordNREvent({ eventType: NEWRELIC_TABLES.MCP_CART_HANDOFF, state, status, surface, ...attributes }, !sendNow);
};

// On the web, login leaves the page; this marker tells the reloaded page that a login was tried.
export const markMcpCartLoginAttempt = (): void => {
    Storage.setItem(LOGIN_ATTEMPT_STORAGE_KEY, true);
};

export const consumeMcpCartLoginAttempt = (): boolean => {
    const attempted = Storage.getItem<boolean>(LOGIN_ATTEMPT_STORAGE_KEY) === true;
    Storage.removeItem(LOGIN_ATTEMPT_STORAGE_KEY);
    return attempted;
};
