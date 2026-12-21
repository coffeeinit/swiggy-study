import React, { memo } from "react";

// components
import { FoodSymbolIconSvg } from "@cart-ui/widgets/food-symbol-icon";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { NAME_ICON_SIZE_PX } from "./constants";
import { getFoodSymbolType } from "./helpers";
import { NameContainer, NameIcon, NameText } from "./styles";
import { NameItemsProps } from "./type";

const NameItems = ({ name }: NameItemsProps) => {
    if (isEmpty(name)) {
        return null;
    }

    return (
        <NameContainer>
            {name.map((item, index) => {
                if (item.type === "icon") {
                    if (isEmpty(item.icon)) {
                        return null;
                    }
                    const vegType = getFoodSymbolType(item.icon);

                    return (
                        <NameIcon
                            key={`${item.icon}-${index}`}
                            style={item.properties?.style}
                            data-testid={PL_CART_ITEM_TEST_IDS.NAME.ICON}
                        >
                            <FoodSymbolIconSvg vegType={vegType} size={NAME_ICON_SIZE_PX} />
                        </NameIcon>
                    );
                }

                if (item.type === "text") {
                    if (isEmpty(item.text)) {
                        return null;
                    }

                    return (
                        <NameText
                            key={`${item.text}-${index}`}
                            variant={item.properties?.dls?.textVariant ?? "V2.body2.neutral.regular"}
                            color={item.properties?.dls?.textColor}
                            style={item.properties?.style}
                            maxLines={2}
                            data-testid={PL_CART_ITEM_TEST_IDS.NAME.TEXT}
                        >
                            {item.text}
                        </NameText>
                    );
                }

                return null;
            })}
        </NameContainer>
    );
};

export default memo(NameItems);
