import React, { memo } from "react";

// components
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { PriceContainer } from "./styles";
import { CartItemPriceProps } from "./type";

const CartItemPrice = ({ price }: CartItemPriceProps) => {
    if (isEmpty(price)) {
        return null;
    }

    return (
        <PriceContainer aria-hidden="true" data-testid={PL_CART_ITEM_TEST_IDS.PRICE.CONTAINER}>
            {price.map((item, index) => (
                <Text
                    key={`${item.text}-${index}`}
                    variant={item.properties?.dls?.textVariant || "V2.body2.neutral.regular"}
                    color={item.properties?.dls?.textColor || "text_High_Emphasis"}
                    style={item.properties?.style}
                    data-testid={PL_CART_ITEM_TEST_IDS.PRICE.TEXT}
                >
                    {item.text}
                </Text>
            ))}
        </PriceContainer>
    );
};

export default memo(CartItemPrice);
