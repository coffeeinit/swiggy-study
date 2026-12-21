// deps
import React from "react";

// styles
import { CartGroupHeader, CartGroupHeaderTitle } from "../styles";

interface CartGroupTitleProps {
    title: string;
    "data-testid"?: string;
    headerClassName?: string;
    isCartV3?: boolean;
}

function CartGroupTitle({
    title,
    "data-testid": dataTestId,
    headerClassName,
    isCartV3 = false,
}: CartGroupTitleProps): React.ReactElement {
    return (
        <CartGroupHeader className={headerClassName}>
            <CartGroupHeaderTitle
                data-testid={dataTestId}
                variant={isCartV3 ? "V2.body2.neutral.bold" : "V2.body1.neutral.bold"}
                asElement="h2"
            >
                {title}
            </CartGroupHeaderTitle>
        </CartGroupHeader>
    );
}

export default CartGroupTitle;
