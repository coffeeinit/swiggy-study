import React, { memo } from "react";

// components
import { CartAddItems } from "@swiggy-private/cart-ui";

interface PLCartItemAddItemsNodeProps {
    text?: string;
    autoAddPlan: string;
    isCartBoltEnabled: boolean;
    disableRedirectionToMenu: boolean;
    onClick: () => void;
    isCartV3?: boolean;
}

const PLCartItemAddItemsNode = ({
    text,
    autoAddPlan,
    isCartBoltEnabled,
    disableRedirectionToMenu,
    onClick,
    isCartV3,
}: PLCartItemAddItemsNodeProps) => {
    if (disableRedirectionToMenu || isCartBoltEnabled) {
        return null;
    }

    return <CartAddItems text={text} autoAddPlan={autoAddPlan} onClick={onClick} isCartV3={isCartV3} />;
};

export default memo(PLCartItemAddItemsNode);
