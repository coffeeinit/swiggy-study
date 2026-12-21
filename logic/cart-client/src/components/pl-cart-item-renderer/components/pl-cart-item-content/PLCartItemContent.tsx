import React, { memo, useCallback, useEffect } from "react";

// components
import {
    CartItemGroupHeader,
    CartItemGroupHeaderTitleItem,
    CartItemNameItem,
    CartItemRow,
    ItemGroup,
    ItemGroupSeparator,
    MembershipItemNudge,
    PLMenuItemsCallout,
} from "@swiggy-private/cart-ui";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import { PLCartItemNRState, recordPLCartItemEvent } from "@cart-client/helpers/PLCartItemNREvents";

// constants
import { DEAL_RUSH_GROUP_TAG_ID } from "@cart-client/constants/index";

// types
import {
    PLCartItemContentGroup,
    PLCartItemContentMenuItemsCallout,
    PLMembershipItem,
    PLRegularCartItem,
    PL_CART_ITEM_GROUP_TYPE,
    REWARD_TYPE,
} from "@swiggy-private/cart-types";

import { PLCartItemContentGroupProps, PLCartItemContentProps, PLGroupTaggedLocalCartParams } from "./type";

const KNOWN_GROUP_TYPES: ReadonlySet<string> = new Set(Object.values(PL_CART_ITEM_GROUP_TYPE));

const FREEBIE_GROUP_ID = "FREEBIE";
const GROUP_ID_KEY = "group_id";

const ContentGroupNode = ({
    node,
    overlay,
    isFirstItemGroup,
    isLastItemGroup,
    menuItemsCalloutAnalytics,
    onItemQuantityChange,
    onItemCustomise,
    onItemRemove,
    onGroupHeaderImpression,
    updatingItemUuid,
    isCartV3 = false,
}: PLCartItemContentGroupProps) => {
    // BE/FE contract drift detector: unknown group types render nothing below, so
    // without this event they would silently drop content.
    const groupType = node.group_type;
    useEffect(() => {
        if (isEmpty(groupType) || !KNOWN_GROUP_TYPES.has(groupType as string)) {
            recordPLCartItemEvent(PLCartItemNRState.UNKNOWN_GROUP_TYPE, { type: String(groupType) });
        }
    }, [groupType]);

    const renderCartItems = useCallback(
        (items?: unknown[]) => {
            const groupItems = (items as PLRegularCartItem[] | undefined) ?? [];
            const isFreebieAt = (index: number) =>
                groupItems[index]?.localCartParams?.rewardType === REWARD_TYPE.FREEBIE;

            return groupItems.map((item, index) => {
                const isUpdating = !isEmpty(updatingItemUuid) && item.uuid === updatingItemUuid;
                const isFreebie = isFreebieAt(index);
                const showFreebieSeparator = isFreebie && index > 0 && !isFreebieAt(index - 1);

                return (
                    <React.Fragment key={item.uuid}>
                        {showFreebieSeparator && (
                            <ItemGroupSeparator $inGroup aria-hidden="true" isFreeBie={isFreebie} />
                        )}
                        <CartItemRow
                            name={item.name as CartItemNameItem[] | undefined}
                            selectedAddons={item.selected_addons}
                            selectedVariants={item.selected_variants}
                            price={item.price}
                            quantity={item.quantity}
                            unavailable={Boolean(item.unavailable)}
                            customisable={item.customisable}
                            isFreebie={isFreebie}
                            flushBottom={!isFreebie && isFreebieAt(index + 1)}
                            offerLimitMessage={item.item_limit_reached_message}
                            updating={isUpdating}
                            onQuantityChange={(action) => onItemQuantityChange?.(item.uuid, action)}
                            onCustomise={() => onItemCustomise?.(item.uuid)}
                            onRemoveUnavailable={() => onItemRemove?.(item.uuid)}
                            isCartV3={isCartV3}
                        />
                    </React.Fragment>
                );
            });
        },
        [updatingItemUuid, isCartV3, onItemQuantityChange, onItemCustomise, onItemRemove],
    );

    switch (node.group_type) {
        case PL_CART_ITEM_GROUP_TYPE.MEMBERSHIP_ITEM:
            return (
                <>
                    {((node.items as PLMembershipItem[] | undefined) ?? []).map((item, index) => (
                        <MembershipItemNudge
                            key={item.item_id || index}
                            name={item.name}
                            image_id={item.image_id}
                            price={item.price}
                            description={item.description}
                            cta={item.cta}
                            style={item.properties?.style}
                            overlay={overlay}
                        />
                    ))}
                </>
            );
        case PL_CART_ITEM_GROUP_TYPE.REGULAR:
            return (
                <ItemGroup $isFirstItemGroup={isFirstItemGroup} $isLastItemGroup={isLastItemGroup}>
                    {renderCartItems(node.items)}
                </ItemGroup>
            );
        case PL_CART_ITEM_GROUP_TYPE.MENU_ITEMS_CALLOUT:
            return (
                <PLMenuItemsCallout
                    group={node as PLCartItemContentMenuItemsCallout}
                    analyticsPayload={menuItemsCalloutAnalytics}
                />
            );
        case PL_CART_ITEM_GROUP_TYPE.OFFER_GROUP: {
            const groupItems = (node.items as PLRegularCartItem[] | undefined) ?? [];
            const isDealRush = groupItems.some(
                (item) =>
                    (item?.localCartParams as PLGroupTaggedLocalCartParams | undefined)?.item_group_tag_id ===
                    DEAL_RUSH_GROUP_TAG_ID,
            );
            return (
                <ItemGroup
                    $isFirstItemGroup={isFirstItemGroup}
                    $isLastItemGroup={isLastItemGroup}
                    style={node.properties?.style}
                >
                    <CartItemGroupHeader
                        title={node.header?.title as CartItemGroupHeaderTitleItem[] | undefined}
                        style={node.header?.properties?.style}
                        onImpression={onGroupHeaderImpression ? () => onGroupHeaderImpression(isDealRush) : undefined}
                    />
                    {renderCartItems(node.items)}
                </ItemGroup>
            );
        }
        default:
            return null;
    }
};

const PLCartItemContent = ({
    content,
    menuItemsCalloutAnalytics,
    overlay,
    onItemQuantityChange,
    onItemCustomise,
    onItemRemove,
    onGroupHeaderImpression,
    updatingItemUuid,
    isCartV3 = false,
}: PLCartItemContentProps) => {
    if (isEmpty(content)) {
        return null;
    }

    const itemGroupPositions = content.reduce<number[]>((positions, node, index) => {
        const groupType = (node as PLCartItemContentGroup).group_type;
        if (groupType === PL_CART_ITEM_GROUP_TYPE.REGULAR || groupType === PL_CART_ITEM_GROUP_TYPE.OFFER_GROUP) {
            positions.push(index);
        }
        return positions;
    }, []);
    const firstItemGroupIndex = itemGroupPositions[0];
    const lastItemGroupIndex = itemGroupPositions[itemGroupPositions.length - 1];

    return (
        <>
            {content.map((node, index) => {
                const group = node as PLCartItemContentGroup;
                const isItemGroup =
                    group.group_type === PL_CART_ITEM_GROUP_TYPE.REGULAR ||
                    group.group_type === PL_CART_ITEM_GROUP_TYPE.OFFER_GROUP;
                const showSeparator = isItemGroup && index !== lastItemGroupIndex;
                const isFreebieGroup = (group as Record<string, unknown>)[GROUP_ID_KEY] === FREEBIE_GROUP_ID;

                return (
                    <React.Fragment key={`${group.group_type}-${index}`}>
                        <ContentGroupNode
                            node={group}
                            overlay={overlay}
                            isFirstItemGroup={index === firstItemGroupIndex}
                            isLastItemGroup={index === lastItemGroupIndex}
                            menuItemsCalloutAnalytics={menuItemsCalloutAnalytics}
                            onItemQuantityChange={onItemQuantityChange}
                            onItemCustomise={onItemCustomise}
                            onItemRemove={onItemRemove}
                            onGroupHeaderImpression={onGroupHeaderImpression}
                            updatingItemUuid={updatingItemUuid}
                            isCartV3={isCartV3}
                        />
                        {showSeparator && <ItemGroupSeparator aria-hidden="true" isFreeBie={isFreebieGroup} />}
                    </React.Fragment>
                );
            })}
        </>
    );
};

export default memo(PLCartItemContent);
