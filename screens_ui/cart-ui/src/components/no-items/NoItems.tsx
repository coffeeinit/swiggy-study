// deps
import React, { memo } from "react";

// internal-deps
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// constants
import { NO_ITEMS_ADDED, NO_ITEMS_ADDED_YET, NO_ITEMS_ADDED_YET_MRO_SHARED_CART } from "@cart-ui/constants/GroupCart";

// styles
import { Container } from "./NoItems.style";

interface IProps {
    isCurrentItemFromSameUser?: boolean;
    isMROSharedCart?: boolean;
}

const NoItems = ({ isCurrentItemFromSameUser = false, isMROSharedCart = false }: IProps) => {
    return (
        <Container>
            {isMROSharedCart && (
                <Text variant="V2.body2.neutral.medium" color="text_disabled">
                    {NO_ITEMS_ADDED_YET_MRO_SHARED_CART}
                </Text>
            )}
            {!isMROSharedCart && (
                <Text variant="V2.body2.neutral.medium" color="text_Low_Emphasis">
                    {isCurrentItemFromSameUser ? NO_ITEMS_ADDED_YET : NO_ITEMS_ADDED}
                </Text>
            )}
        </Container>
    );
};

export default memo(NoItems);
