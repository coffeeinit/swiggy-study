import { useCallback, useContext, useMemo } from "react";

// Types
import { ApiMenuCartItem, GroupOrderAnalyticsPayload, PLRegularCartItem } from "@swiggy-private/cart-types";
import { QTY_CHANGE_ACTION_TYPE } from "@swiggy-private/cart-ui";

// Contexts
import { AnalyticsContext, GroupOrderCartContext } from "@swiggy-private/checkout-core";

// Utils
import { isEmpty } from "@swiggy-private/js-utils";

// Analytics events
import {
    clickCustomiseUpdateItem,
    clickItemDecrement,
    clickItemIncrement,
    clickRemoveSingleOOSItem,
    impressionItemListHeader,
    impressionNormalCustimsation,
    impressionProgressiveCustimsation,
} from "@cart-client/analytics/events";

const PL_STEPPER_ANALYTICS_CONTEXT = "cart-item";

interface PLGroupTaggedLocalCartParams extends ApiMenuCartItem {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    item_group_tag_id?: string | null;
}

const getAnalyticsItemId = (item: PLRegularCartItem): string | undefined => {
    const menuItemId = item.localCartParams?.menu_item_id ?? item.item_id;
    return isEmpty(menuItemId) ? undefined : String(menuItemId);
};

export const usePLCartItemAnalytics = () => {
    const { clickEvent, impressionEvent } = useContext(AnalyticsContext);
    const { state: groupCartState } = useContext(GroupOrderCartContext);

    const groupCartData = useMemo(
        () =>
            ({
                groupCartId: groupCartState.data?.group_cart_id,
            }) as GroupOrderAnalyticsPayload,
        [groupCartState.data?.group_cart_id],
    );

    const onStepperClick = useCallback(
        (item: PLRegularCartItem, action: QTY_CHANGE_ACTION_TYPE) => {
            const itemId = getAnalyticsItemId(item);
            if (isEmpty(itemId)) {
                return;
            }

            const currentQuantity = item.quantity ?? item.localCartParams?.quantity ?? 0;
            const itemQuantity =
                action === QTY_CHANGE_ACTION_TYPE.INCREMENT ? currentQuantity + 1 : currentQuantity - 1;
            const analyticsFn = action === QTY_CHANGE_ACTION_TYPE.INCREMENT ? clickItemIncrement : clickItemDecrement;
            analyticsFn(
                {
                    itemId,
                    itemQuantity,
                    itemType: PL_STEPPER_ANALYTICS_CONTEXT,
                    itemGroupTagId: (item.localCartParams as PLGroupTaggedLocalCartParams | undefined)
                        ?.item_group_tag_id,
                },
                clickEvent,
                groupCartData,
            );
        },
        [clickEvent, groupCartData],
    );

    const onCustomiseClick = useCallback(
        (item: PLRegularCartItem) => {
            const itemId = getAnalyticsItemId(item);
            if (isEmpty(itemId)) {
                return;
            }
            clickCustomiseUpdateItem(itemId, clickEvent);
        },
        [clickEvent],
    );

    const onRepeatModalImpression = useCallback(
        (item: PLRegularCartItem) => {
            const itemId = getAnalyticsItemId(item);
            if (isEmpty(itemId)) {
                return;
            }
            impressionNormalCustimsation(itemId, impressionEvent);
        },
        [impressionEvent],
    );

    const onRepeatModalCustomiseClick = useCallback(
        (item: PLRegularCartItem) => {
            const itemId = getAnalyticsItemId(item);
            if (isEmpty(itemId)) {
                return;
            }
            impressionProgressiveCustimsation(itemId, impressionEvent);
        },
        [impressionEvent],
    );

    const onGroupHeaderImpression = useCallback(
        (isDealRush: boolean) => {
            impressionItemListHeader(impressionEvent, isDealRush);
        },
        [impressionEvent],
    );

    const onOOSRemoveClick = useCallback(
        (item: PLRegularCartItem) => {
            const itemId = getAnalyticsItemId(item);
            if (isEmpty(itemId)) {
                return;
            }
            const price = item.localCartParams?.final_price ?? item.localCartParams?.base_price ?? 0;
            clickRemoveSingleOOSItem({ itemId, price }, clickEvent);
        },
        [clickEvent],
    );

    return {
        onStepperClick,
        onCustomiseClick,
        onRepeatModalImpression,
        onRepeatModalCustomiseClick,
        onGroupHeaderImpression,
        onOOSRemoveClick,
    };
};

export default usePLCartItemAnalytics;
