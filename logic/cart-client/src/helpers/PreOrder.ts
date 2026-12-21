import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { isEmpty } from "@swiggy-private/js-utils";

export const getPreOrderData = (cartResponse: ReviewedCart | null) => {
    return cartResponse?.data?.loot_deals_pre_order_data;
};

export const isPreOrderEnabled = (cartResponse: ReviewedCart | null) => {
    return !isEmpty(getPreOrderData(cartResponse));
};
