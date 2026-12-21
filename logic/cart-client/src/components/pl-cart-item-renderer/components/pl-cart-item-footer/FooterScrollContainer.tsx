import React, { memo } from "react";

// styles
import {
    CartItemRelativeContainer,
    ContainerStyled,
} from "@cart-client/components/cart-items-actions/CartItemActions.styled";

// Mirrors the legacy CartItemActions horizontal scroll container (cake pill / PMM arrow
// positioning depends on it). The footer only mounts when nodes exist, so content is
// never empty.
const FooterScrollContainer = memo(
    React.forwardRef<HTMLDivElement, { children: React.ReactNode }>(({ children }, ref) => (
        <CartItemRelativeContainer isContentEmpty={false} ref={ref}>
            <ContainerStyled isContentEmpty={false}>{children}</ContainerStyled>
        </CartItemRelativeContainer>
    )),
);

FooterScrollContainer.displayName = "FooterScrollContainer";

export default FooterScrollContainer;
