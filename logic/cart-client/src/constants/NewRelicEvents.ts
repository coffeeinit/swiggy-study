export const TIMER_RESPONSE_SOURCE = {
    GET_CART: "GET_CART",
    UPDATE_CART: "UPDATE_CART",
    PERFORM_UPDATE_CART: "PERFORM_UPDATE_CART",
};

// MRO cross-sell restaurant widget events, logged under NEWRELIC_TABLES.MRO_CROSS_SELL.
export const CROSS_SELL_ADD_NR_EVENTS = {
    ADD_CLICK: "cross_sell_restaurant_add_click",
    UPDATE_CART_SUCCESS: "cross_sell_restaurant_update_cart_success",
    UPDATE_CART_ERROR: "cross_sell_restaurant_update_cart_error",
    BRIDGE_UPDATE_SUCCESS: "cross_sell_restaurant_bridge_update_success",
    BRIDGE_UPDATE_ERROR: "cross_sell_restaurant_bridge_update_error",
    REDIRECT_TO_MRO_CART: "cross_sell_restaurant_redirect_to_mro_cart",
};

// error value for UPDATE_CART_ERROR when the suggestion card is missing required fields.
export const MRO_CROSS_SELL_MISSING_SUGGESTION_DATA_ERROR = "payload is missing required fields";
