import React, { memo, useCallback, useEffect, useState } from "react";

import { isEmpty } from "@swiggy-private/js-utils";
import { DishStyle, PLCartItemDetails, RestaurantDetails } from "@swiggy-private/cart-types";
import { PL_CART_ITEM_RENDERER_TEST_IDS } from "@swiggy-private/cart-test-ids";
import {
    CartItemNameItem,
    CustomiseRepeatModal,
    QTY_CHANGE_ACTION_TYPE,
    getItemNameText,
    getNameIconVegType,
} from "@swiggy-private/cart-ui";
import { MroRxCardHeaderProps } from "@cart-client/helpers/buildMroRxCardHeaderProps";
import { useOneMembershipNudgeProps } from "@cart-client/components/one-membership-nudge-wrapper";
import { useMenuCalloutAnalytics } from "@cart-client/hooks/useMenuCalloutAnalytics";
import { usePLCartItemActions } from "@cart-client/hooks/usePLCartItemActions";
import { usePLCartItemAnalytics } from "@cart-client/hooks/usePLCartItemAnalytics";
import { findPLItemByUuid } from "@cart-client/helpers/PLCartItemActions";
import { GiftingReviewedCart } from "@cart-client/interfaces/GiftingCart";
import { ReviewedCart } from "@cart-client/interfaces/Cart";

import { Container } from "./styles";
import PLCartItemContent from "./components/pl-cart-item-content/PLCartItemContent";
import PLCartItemFooter from "./components/pl-cart-item-footer/PLCartItemFooter";
import PLCartItemSectionHeader from "./components/pl-cart-item-section-header/PLCartItemSectionHeader";

export type { MroRxCardHeaderProps };

export interface PLCartItemRendererProps {
    details: PLCartItemDetails[];
    restaurantId?: string | number;
    restaurantDetails?: RestaurantDetails;
    dishStyle?: DishStyle;
    cartResponse?: ReviewedCart | GiftingReviewedCart | null;
    goToMenu?: (restaurantId?: string | number) => void;
    specialInstruction?: string;
    isCroutonVisible?: boolean;
    isBulkOrderFn?: boolean;
    isIrctcCartSession?: boolean;
    disableRedirectionToMenu?: boolean;
    mroRxCardHeaderProps?: MroRxCardHeaderProps;
    isCartV3?: boolean;
}

const PLCartItemRenderer = ({
    details,
    restaurantId,
    restaurantDetails,
    dishStyle,
    cartResponse,
    goToMenu,
    specialInstruction,
    isCroutonVisible,
    isBulkOrderFn,
    isIrctcCartSession,
    disableRedirectionToMenu,
    mroRxCardHeaderProps,
    isCartV3,
}: PLCartItemRendererProps) => {
    const menuItemsCalloutAnalytics = useMenuCalloutAnalytics(cartResponse ?? null);
    // PL details carry the nudge content from the backend, but not the plan state,
    // handlers and analytics. The legacy one-membership hook owns those; the overlay
    // bridges the two so the PL nudge reuses the existing plan actions.
    const membershipNudgeProps = useOneMembershipNudgeProps();
    const overlay = isEmpty(membershipNudgeProps.planDetails) ? undefined : membershipNudgeProps;
    const { onItemQuantityChange, onItemCustomisation, onItemRemove, updatingItemUuid } = usePLCartItemActions({
        details,
        restaurantId,
        restaurantDetails,
        dishStyle,
    });
    const {
        onStepperClick,
        onCustomiseClick,
        onRepeatModalImpression,
        onRepeatModalCustomiseClick,
        onGroupHeaderImpression,
        onOOSRemoveClick,
    } = usePLCartItemAnalytics();
    const [repeatModalUuid, setRepeatModalUuid] = useState<string | null>(null);

    const handleQuantityChange = useCallback(
        (uuid: string | undefined, action: QTY_CHANGE_ACTION_TYPE) => {
            const item = findPLItemByUuid(details, uuid);
            if (item) {
                onStepperClick(item, action);
            }
            if (action === QTY_CHANGE_ACTION_TYPE.INCREMENT && item?.customisable) {
                setRepeatModalUuid(item.uuid ?? null);
                return;
            }
            onItemQuantityChange(uuid, action);
        },
        [details, onItemQuantityChange, onStepperClick],
    );

    const handleCustomise = useCallback(
        (uuid: string | undefined) => {
            const item = findPLItemByUuid(details, uuid);
            if (item) {
                onCustomiseClick(item);
            }
            onItemCustomisation(uuid, false);
        },
        [details, onCustomiseClick, onItemCustomisation],
    );

    const handleRemoveItem = useCallback(
        (uuid: string | undefined) => {
            const item = findPLItemByUuid(details, uuid);
            if (item) {
                onOOSRemoveClick(item);
            }
            onItemRemove(uuid);
        },
        [details, onOOSRemoveClick, onItemRemove],
    );

    const closeRepeatModal = useCallback(() => setRepeatModalUuid(null), []);

    const repeatModalItem = findPLItemByUuid(details, repeatModalUuid ?? undefined);
    const repeatModalItemName = (repeatModalItem?.name ?? []) as CartItemNameItem[];

    const rowUpdatingItemUuid = repeatModalUuid ?? updatingItemUuid;

    useEffect(() => {
        const modalItem = findPLItemByUuid(details, repeatModalUuid ?? undefined);
        if (modalItem) {
            onRepeatModalImpression(modalItem);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [repeatModalUuid]);

    if (isEmpty(details)) {
        return null;
    }

    return (
        <>
            {details.map((section, index) => (
                <Container
                    key={section.restaurant_id ?? index}
                    data-testid={PL_CART_ITEM_RENDERER_TEST_IDS.CONTAINER}
                    style={section.style}
                    isCartV3={isCartV3}
                >
                    {!isEmpty(section.header) && (
                        <PLCartItemSectionHeader mroRxCardHeaderProps={mroRxCardHeaderProps} />
                    )}
                    <PLCartItemContent
                        content={section.content}
                        menuItemsCalloutAnalytics={menuItemsCalloutAnalytics}
                        overlay={overlay}
                        onItemQuantityChange={handleQuantityChange}
                        onItemCustomise={handleCustomise}
                        onItemRemove={handleRemoveItem}
                        onGroupHeaderImpression={onGroupHeaderImpression}
                        updatingItemUuid={rowUpdatingItemUuid}
                        isCartV3={isCartV3}
                    />
                    {/* Footer renders below content; mounted only when BE sends footer nodes. */}
                    {!isEmpty(section.footer) && (
                        <PLCartItemFooter
                            footer={section.footer}
                            details={details}
                            restaurantId={restaurantId}
                            cartResponse={cartResponse}
                            goToMenu={goToMenu}
                            specialInstruction={specialInstruction}
                            isCroutonVisible={isCroutonVisible}
                            isBulkOrderFn={isBulkOrderFn}
                            isIrctcCartSession={isIrctcCartSession}
                            disableRedirectionToMenu={disableRedirectionToMenu}
                            isCartV3={isCartV3}
                        />
                    )}
                </Container>
            ))}
            {!isEmpty(repeatModalItem) && (
                <CustomiseRepeatModal
                    isVeg={getNameIconVegType(repeatModalItemName)}
                    name={getItemNameText(repeatModalItemName)}
                    price={repeatModalItem.localCartParams?.final_price ?? 0}
                    onRepeat={() => {
                        onItemQuantityChange(repeatModalItem.uuid, QTY_CHANGE_ACTION_TYPE.INCREMENT);
                        closeRepeatModal();
                    }}
                    onCustomise={() => {
                        onRepeatModalCustomiseClick(repeatModalItem);
                        onItemCustomisation(repeatModalItem.uuid, true);
                        closeRepeatModal();
                    }}
                    onClose={closeRepeatModal}
                />
            )}
        </>
    );
};

export default memo(PLCartItemRenderer);
