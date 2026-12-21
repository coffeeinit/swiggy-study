import React, { memo } from "react";

// components
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { PriceRow } from "./styles";
import { NudgePriceRowProps } from "./type";

const NudgePriceRow = ({ price }: NudgePriceRowProps) => {
    if (isEmpty(price)) {
        return null;
    }

    return (
        <PriceRow data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.PRICE}>
            {price?.map((item, index) => (
                <Text
                    key={`${item.text}-${index}`}
                    variant={item.properties?.dls?.textVariant || "V2.body2.neutral.medium"}
                    color={item.properties?.dls?.textColor || "text_High_Emphasis"}
                    style={item.properties?.style}
                >
                    {item.text}
                </Text>
            ))}
        </PriceRow>
    );
};

export default memo(NudgePriceRow);
