import { PLIncognitoDetails, PL_WIDGET_TYPES, ReviewedCartApiResponse } from "@swiggy-private/cart-types";

export function getPLIncognitoDetails(data?: ReviewedCartApiResponse): PLIncognitoDetails | undefined {
    const card = data?.cards?.find(item => item["widget-type"] === PL_WIDGET_TYPES.INCOGNITO);
    return card?.["widget-type"] === PL_WIDGET_TYPES.INCOGNITO ? card.details : undefined;
}
