import { MARKETPLACE_BUSINESS_LINE, MARKETPLACE_CATEGORY, MARKETPLACE_ID } from "@swiggy-private/cart-types";

// The user's normal Food cart: the chat cart is copied into it, not into a separate cart.
export const FOOD_CART_TENANT = {
    marketplaceBusinessline: MARKETPLACE_BUSINESS_LINE.REGULAR,
    marketplaceCategory: MARKETPLACE_CATEGORY.FOOD,
    marketplaceId: MARKETPLACE_ID.SWIGGY,
};

export const MCP_CART_REPLACE = {
    TITLE: "Use the cart from your chat?",
    MESSAGE: "Your Swiggy cart already has items. Continue with the cart you built in the chat instead?",
    REPLACE_CTA: "Use chat cart",
    KEEP_CTA: "Keep my cart",
};

export const MCP_CART_LOGIN = {
    TITLE: "Log in to see your cart",
    MESSAGE: "Log in with the number you used in the chat to bring your cart over.",
    CTA: "Log in",
};

export const MCP_CART_NOT_FOUND = {
    TITLE: "No cart found",
    MESSAGE:
        "Log in with the number you used in the chat. A cart from the chat expires after a few days, or once the order is placed.",
    CTA: "Go back",
};

export const MCP_CART_ERROR = {
    TITLE: "Something went wrong",
    MESSAGE: "We could not bring your cart over from the chat. Please try again.",
    RETRY_CTA: "Try again",
    BACK_CTA: "Go back",
};

export const MCP_CART_LOGIN_SOURCE = "mcp-cart-handoff";

export const MCP_CART_WEB_EXIT_URL = "/";
