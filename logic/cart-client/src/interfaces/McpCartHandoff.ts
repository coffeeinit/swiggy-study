import { NativeLocalCart } from "@swiggy-private/cart-types";
import { FEATURE_NR_CALL_STATUS, User } from "@swiggy-private/checkout-core";

export enum MCP_CART_HANDOFF_NR_STATE {
    FLOW_ENTRY = "FLOW_ENTRY",
    LOGIN_SHOWN = "LOGIN_SHOWN",
    LOGIN = "LOGIN",
    FETCH_MCP_CART = "FETCH_MCP_CART",
    BUILD_LOCAL_CART = "BUILD_LOCAL_CART",
    READ_LOCAL_CART = "READ_LOCAL_CART",
    REPLACE_PROMPT_SHOWN = "REPLACE_PROMPT_SHOWN",
    REPLACE_ACCEPTED = "REPLACE_ACCEPTED",
    REPLACE_DECLINED = "REPLACE_DECLINED",
    COPY_CART = "COPY_CART",
    OPEN_CART = "OPEN_CART",
    EXIT_WITHOUT_CART = "EXIT_WITHOUT_CART",
    RETRY = "RETRY",
}

export enum MCP_CART_HANDOFF_SURFACE {
    APP = "APP",
    WEB = "WEB",
}

export enum MCP_CART_OPEN_MODE {
    WEB = "WEB",
    WEB_FALLBACK = "WEB_FALLBACK",
}

export interface RecordMcpCartHandoffNREventArgs {
    state: MCP_CART_HANDOFF_NR_STATE;
    status?: FEATURE_NR_CALL_STATUS;
    attributes?: Record<string, string>;
    /** Skips batching, for an event right before the page closes or navigates away. */
    sendNow?: boolean;
}

export enum MCP_CART_HANDOFF_SCREEN {
    LOADING = "loading",
    LOGIN = "login",
    CONFIRM_REPLACE = "confirm-replace",
    NOT_FOUND = "not-found",
    ERROR = "error",
}

export type McpCartHandoffState =
    | { screen: MCP_CART_HANDOFF_SCREEN.LOADING }
    | { screen: MCP_CART_HANDOFF_SCREEN.LOGIN }
    | { screen: MCP_CART_HANDOFF_SCREEN.CONFIRM_REPLACE; localCart: NativeLocalCart }
    | { screen: MCP_CART_HANDOFF_SCREEN.NOT_FOUND }
    | { screen: MCP_CART_HANDOFF_SCREEN.ERROR };

export type FetchChatCartResult =
    | { localCart: NativeLocalCart }
    | { failureScreen: MCP_CART_HANDOFF_SCREEN.NOT_FOUND | MCP_CART_HANDOFF_SCREEN.ERROR };

export interface CopyChatCartArgs {
    localCart: NativeLocalCart;
    hadExistingCart: boolean;
}

export interface OpenSwiggyCartArgs {
    openCartInPage: VoidFunction;
    pageOpenedAt: number;
}

export interface LoginForChatCartArgs {
    onLoggedIn: VoidFunction;
    setUser: (user: User) => void;
}
