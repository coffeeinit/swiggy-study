import { STATIC_MWEB_CART, STATIC_MWEB_CART_ASYNC, MWEB_CART } from "@cart-client/constants/Paths";
import { getDownstreamHostsValue } from "@swiggy-private/checkout-core";

export const isStaticHTMLBuild = () => {
    const isStaticHTMLBuild = getDownstreamHostsValue("IS_STATIC_HTML_BUILD") || "false";
    return String(isStaticHTMLBuild) === "true";
};

export const getStaticMwebCartPath = () => {
    if (isStaticHTMLBuild()) {
        if (typeof __ASYNC_PAYMENT_CART__ !== "undefined" && __ASYNC_PAYMENT_CART__) {
            return STATIC_MWEB_CART_ASYNC;
        }
        return STATIC_MWEB_CART;
    }
    return MWEB_CART;
};
