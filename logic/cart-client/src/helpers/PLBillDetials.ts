import {
    PLBillDetailsData,
    PLBillDetailsWidget,
    PL_WIDGET_TYPES,
    ReviewedCartApiResponse,
} from "@swiggy-private/cart-types";

const isPLBillWidget = (card: { "widget-type": string }): card is PLBillDetailsWidget =>
    card["widget-type"] === PL_WIDGET_TYPES.BILL_DETAILS;

export const getPLBillDetails = (data?: ReviewedCartApiResponse | null): PLBillDetailsData | undefined =>
    data?.cards?.find(isPLBillWidget)?.details;
