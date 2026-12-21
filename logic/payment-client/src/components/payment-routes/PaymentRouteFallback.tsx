import React, { memo, ReactElement, useContext } from "react";
import { CoreLayout, PaymentPageLoadingShimmer } from "@swiggy-private/core-ui";
import { DineoutCartContext, DineoutCartType, isBusinessLineDineout } from "@swiggy-private/checkout-core";
import { PaymentRouteFallbackContainer } from "./styles";

/**
 * Suspense fallback for the Payment Options page's lazy routes.
 *
 * The shimmer alone has no page background, so while the page slid in over the cart or bill page that
 * screen showed through it. This renders it inside the same CoreLayout shell (and Dineout/Scenes content
 * background) the payment page uses. Only core-ui and checkout-core imports, which are already in the
 * cart's initial graph, so it adds nothing to the cart bundle.
 */
function PaymentRouteFallback(): ReactElement {
    const { cartType } = useContext(DineoutCartContext);

    return (
        <PaymentRouteFallbackContainer>
            <CoreLayout>
                <CoreLayout.Content
                    isDineoutCart={isBusinessLineDineout()}
                    isScenesCart={cartType === DineoutCartType.EVENT_BOOKING_CART}
                >
                    <PaymentPageLoadingShimmer />
                </CoreLayout.Content>
            </CoreLayout>
        </PaymentRouteFallbackContainer>
    );
}

export default memo(PaymentRouteFallback);
