// internal deps
import React, { memo, useCallback } from "react";

// component
import ToingHeaderContent, { ToingHeaderContentProps } from "../cart-header-content/ToingHeaderContent";

// Icons
import { Circle, Line } from "@swiggy-private/core-ui";

// Interface
import { IPreOrderData } from "@swiggy-private/cart-types";

// Styles
import {
    BORDER_HIGHLIGHT_LAYER_INDEXES,
    CartPreOrderAddressWidgetBorder,
    CartPreOrderAddressWidgetBorderBase,
    CartPreOrderAddressWidgetBorderHighlight,
    CartPreOrderAddressWidgetBorderHighlightLayer,
    CartPreOrderAddressWidgetContainer,
    CartPreOrderAddressWidgetContent,
    CartPreOrderAddressWidgetRoot,
} from "./style";

interface ICartPreOrderAddressWidgetProps extends ToingHeaderContentProps {
    preOrderData: IPreOrderData;
    userLoggedIn?: boolean;
    showBorderAnimation?: boolean;
    onBorderAnimationEnd?: VoidFunction;
    onImpressionSla?: VoidFunction;
}

const CartPreOrderAddressWidget = (props: ICartPreOrderAddressWidgetProps) => {
    const {
        restaurantName,
        selectedAddress,
        onAddressDropdownClick,
        handleRestaurantNameClick,
        onImpressionCartHeaderContent,
        onClickCartHeaderDropdown,
        showAddressNudgeIcon,
        isRtbXpEnabled,
        preOrderData,
        userLoggedIn,
        showBorderAnimation = true,
        onBorderAnimationEnd,
        onImpressionSla,
    } = props;

    const handleBorderHighlightAnimationEnd = useCallback(
        (event: React.AnimationEvent<SVGGElement>) => {
            if (event.target === event.currentTarget) {
                onBorderAnimationEnd?.();
            }
        },
        [onBorderAnimationEnd],
    );

    return (
        <CartPreOrderAddressWidgetRoot>
            <CartPreOrderAddressWidgetContainer>
                <CartPreOrderAddressWidgetBorder aria-hidden="true">
                    <CartPreOrderAddressWidgetBorderBase />
                    {showBorderAnimation && (
                        <CartPreOrderAddressWidgetBorderHighlight onAnimationEnd={handleBorderHighlightAnimationEnd}>
                            {BORDER_HIGHLIGHT_LAYER_INDEXES.map((layerIndex) => (
                                <CartPreOrderAddressWidgetBorderHighlightLayer
                                    key={layerIndex}
                                    $layerIndex={layerIndex}
                                />
                            ))}
                        </CartPreOrderAddressWidgetBorderHighlight>
                    )}
                </CartPreOrderAddressWidgetBorder>
                <CartPreOrderAddressWidgetContent>
                    <Circle filled color="text_disabled" height={10} width={10} />
                    <Line filled color="text_disabled" height={18} width={2} />
                    <Circle filled color="special_primary" showRipple rippleColor="#f78bdc" height={10} width={10} />
                </CartPreOrderAddressWidgetContent>
                <ToingHeaderContent
                    restaurantName={restaurantName}
                    selectedAddress={selectedAddress}
                    onAddressDropdownClick={onAddressDropdownClick}
                    handleRestaurantNameClick={handleRestaurantNameClick}
                    onImpressionCartHeaderContent={onImpressionCartHeaderContent}
                    onClickCartHeaderDropdown={onClickCartHeaderDropdown}
                    showAddressNudgeIcon={showAddressNudgeIcon}
                    isRtbXpEnabled={isRtbXpEnabled}
                    preOrderDataInfo={preOrderData}
                    userLoggedIn={userLoggedIn}
                    onImpressionSla={onImpressionSla}
                />
            </CartPreOrderAddressWidgetContainer>
        </CartPreOrderAddressWidgetRoot>
    );
};

export default memo(CartPreOrderAddressWidget);
