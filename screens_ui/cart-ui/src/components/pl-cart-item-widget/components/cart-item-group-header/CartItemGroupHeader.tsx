import React, { memo, useCallback } from "react";

// components
import { ElementVisibilitySensor } from "@swiggy-private/dls-web-core/dist/components/ElementVisibilitySensor";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { HeaderContainer } from "./styles";
import TitleItems from "./TitleItems";
import { CartItemGroupHeaderProps } from "./type";

const CartItemGroupHeader = ({ title, style, onImpression }: CartItemGroupHeaderProps) => {
    const onVisibilityChange = useCallback(
        (isVisible: boolean) => {
            if (isVisible) {
                onImpression?.();
            }
        },
        [onImpression],
    );

    if (isEmpty(title)) {
        return null;
    }

    return (
        <ElementVisibilitySensor senseOnce={true} onVisibilityChange={onVisibilityChange}>
            <HeaderContainer style={style} data-testid={PL_CART_ITEM_TEST_IDS.GROUP_HEADER.CONTAINER}>
                <TitleItems title={title} />
            </HeaderContainer>
        </ElementVisibilitySensor>
    );
};

export default memo(CartItemGroupHeader);
