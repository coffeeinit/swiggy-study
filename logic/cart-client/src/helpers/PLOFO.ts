import { PLOFODetails, PL_WIDGET_TYPES, ReviewedCartApiResponse } from "@swiggy-private/cart-types";

export function getPLOFODetails(data?: ReviewedCartApiResponse): PLOFODetails | undefined {
    const card = data?.cards?.find(item => item["widget-type"] === PL_WIDGET_TYPES.OFO);
    return card?.["widget-type"] === PL_WIDGET_TYPES.OFO ? card.details : undefined;
}
