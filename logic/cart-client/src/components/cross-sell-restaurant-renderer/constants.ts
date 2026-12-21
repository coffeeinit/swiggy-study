export const MRO_CART_STATE_QUERY = "?state=MRO_FOOD_CART";

// Same static build AssetController serves as the MRO cart interceptLink.
export const MRO_CART_STATIC_PAGE_PATH = "/static-html/mro-cart-main-app/";

export const LOCAL_HOSTNAMES = ["localhost"];

// The cart response gates this widget via a cards[] entry, same channel as the
// PL bill-details and voucher cross-sell widgets.
export const MRO_CROSS_SELL_WIDGET_TYPE = "mro_cross_sell";

// Analytics cart_type values for the MRO cross-sell events.
export const MRO_CROSS_SELL_CART_TYPE = {
    MRO: "MRO",
    NON_MRO: "",
} as const;
