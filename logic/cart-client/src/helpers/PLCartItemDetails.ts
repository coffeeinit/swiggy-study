import { isEmpty } from "@swiggy-private/js-utils";
import {
    PLCartItemDetails,
    PLItemDetailsWidget,
    PL_WIDGET_TYPES,
    ReviewedCartApiResponse,
} from "@swiggy-private/cart-types";

import { normaliseId } from "@cart-client/helpers/MROFoodCart";
import { PLCartItemNRState, recordPLCartItemEvent } from "@cart-client/helpers/PLCartItemNREvents";

const isPLItemDetailsWidget = (card: { "widget-type": string }): card is PLItemDetailsWidget =>
    card["widget-type"] === PL_WIDGET_TYPES.ITEM_DETAILS;

export const getPLCartItemDetails = (
    data?: ReviewedCartApiResponse | null,
    restaurantId?: string | number,
): PLCartItemDetails[] | undefined => {
    const details = data?.cards?.find(isPLItemDetailsWidget)?.details;
    if (isEmpty(restaurantId) || isEmpty(details)) {
        return details;
    }

    const normalisedRxId = normaliseId(restaurantId);
    const matchingSections = details?.filter((section) => normaliseId(section?.restaurant_id) === normalisedRxId);
    if (isEmpty(matchingSections)) {
        recordPLCartItemEvent(PLCartItemNRState.RXID_MISMATCH, { restaurantId: String(restaurantId) });
    }
    return matchingSections;
};
