// deps
import React, { memo, useCallback } from "react";

// internal-deps
import { Button } from "@swiggy-private/dls-web-core/dist/components/Button";
import { useEffectOnce } from "@swiggy-private/core-ui";

// test ids
import { GROUP_CART_ORDER_DATA_TEST_IDS } from "@swiggy-private/cart-test-ids";

// styles
import { AddMoreItemsTextContainer, Container } from "./AddMoreItems.style";

// constants
import { ADD_MORE_ITEMS, MRO_GROUP_ORDER_START_ADDING_ITEMS, START_ADDING_ITEMS } from "@cart-ui/constants/GroupCart";
//dls
import { default as ChevronRightFilledIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/chevronRight/16";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
export interface IAddMoreItems {
    areItemsEmpty: boolean;
    impressionEvent?: VoidFunction;
    isMroGroupOrder?: boolean;
    onClick?: VoidFunction;
    isMroSharedGroupCart?: boolean;
}

const AddMoreItems = (props: IAddMoreItems) => {
    const { impressionEvent, areItemsEmpty, isMroGroupOrder = false, onClick, isMroSharedGroupCart = false } = props;

    const theme = useTheme();

    useEffectOnce(() => {
        impressionEvent?.();
    });

    const getText = useCallback(() => {
        if (isMroGroupOrder) {
            return areItemsEmpty ? MRO_GROUP_ORDER_START_ADDING_ITEMS : ADD_MORE_ITEMS;
        }
        return areItemsEmpty ? START_ADDING_ITEMS : ADD_MORE_ITEMS;
    }, [areItemsEmpty, isMroGroupOrder]);

    return (
        <Button variant="secondary" data-testid={GROUP_CART_ORDER_DATA_TEST_IDS.ADD_MORE_ITEMS} onClick={onClick}>
            <Container>
                <AddMoreItemsTextContainer
                    variant={"V2.body2.neutral.bold"}
                    color="text_Button_Secondary"
                    isMroSharedGroupCart={isMroSharedGroupCart}
                >
                    {getText()}
                </AddMoreItemsTextContainer>
                {isMroSharedGroupCart && (
                    <ChevronRightFilledIcon fill={theme.colors[theme.colorMode].border_Selected} />
                )}
            </Container>
        </Button>
    );
};

export default memo(AddMoreItems);
