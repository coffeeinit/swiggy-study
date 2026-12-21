import React, { memo, useMemo } from "react";

// components
import { DownArrow } from "@cart-ui/widgets/down-arrow";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

// constants
import { TEXTS } from "@cart-ui/constants/index";
import { FREEBIE_TEXT } from "@cart-ui/widgets/food-item-info/constants";

import NameItems from "./NameItems";
import { getCustomisationText } from "./helpers";
import { Customisation, CustomisationButton, CustomisationIcon, CustomisationText, NameBlock } from "./styles";
import { CartItemNameProps } from "./type";

const CartItemName = ({
    name,
    selectedAddons,
    selectedVariants,
    customisable = false,
    isFreebie = false,
    onCustomise,
}: CartItemNameProps) => {
    const customisation = useMemo(
        () => getCustomisationText(selectedAddons, selectedVariants),
        [selectedAddons, selectedVariants],
    );
    const showCustomisation = customisable || !isEmpty(customisation);

    const customisationContent = useMemo(
        () => (
            <>
                <CustomisationText variant="V2.body3.neutral.regular" color="text_Low_Emphasis">
                    {isEmpty(customisation) ? TEXTS.CUSTOMIZE : customisation}
                </CustomisationText>
                <CustomisationIcon>
                    <DownArrow color="rgba(2, 6, 12, 0.45)" />
                </CustomisationIcon>
            </>
        ),
        [customisation],
    );

    if (isEmpty(name) && !showCustomisation && !isFreebie) {
        return null;
    }

    return (
        <NameBlock data-testid={PL_CART_ITEM_TEST_IDS.NAME.CONTAINER}>
            <NameItems name={name} />
            {isFreebie && (
                <Customisation>
                    <CustomisationText variant="V2.body3.neutral.regular" color="text_Low_Emphasis">
                        {FREEBIE_TEXT}
                    </CustomisationText>
                </Customisation>
            )}
            {showCustomisation &&
                (customisable && onCustomise ? (
                    <CustomisationButton
                        type="button"
                        onClick={onCustomise}
                        data-testid={PL_CART_ITEM_TEST_IDS.NAME.CUSTOMISATION}
                    >
                        {customisationContent}
                    </CustomisationButton>
                ) : (
                    <Customisation data-testid={PL_CART_ITEM_TEST_IDS.NAME.CUSTOMISATION}>
                        {customisationContent}
                    </Customisation>
                ))}
        </NameBlock>
    );
};

export default memo(CartItemName);
