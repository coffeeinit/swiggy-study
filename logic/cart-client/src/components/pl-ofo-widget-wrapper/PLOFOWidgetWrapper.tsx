import React, { memo, useContext, useMemo } from "react";

import { ErrorBoundary, useEffectOnce } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { PLOFOWidget } from "@swiggy-private/cart-ui";

import { CartContext } from "@cart-client/contexts/CartContext";
import { getSelectedAddressFromReviewedCart } from "@cart-client/helpers/Cart";
import { getPLOFODetails } from "@cart-client/helpers/PLOFO";
import { useOfoWidgetData } from "@cart-client/hooks/useOfoWidgetData";
import { ReviewedCartApiResponse } from "@swiggy-private/cart-types";

const PLOFOWidgetWrapper = () => {
    const {
        cartState: { reviewedCart: cartResponse, localCart },
    } = useContext(CartContext);

    const details = useMemo(() => getPLOFODetails(cartResponse?.data as ReviewedCartApiResponse), [cartResponse?.data]);

    const selectedAddress = useMemo(
        () => getSelectedAddressFromReviewedCart(cartResponse?.data as ReviewedCartApiResponse),
        [cartResponse?.data],
    );

    const { onActionClick, onImpression } = useOfoWidgetData({
        selectedAddress,
        localCartState: localCart,
    });

    useEffectOnce(() => {
        if (!isEmpty(details?.title)) {
            onImpression();
        }
    });

    if (isEmpty(details)) {
        return null;
    }

    return (
        <ErrorBoundary errorContent={null}>
            <PLOFOWidget details={details} onClick={onActionClick} />
        </ErrorBoundary>
    );
};

export default memo(PLOFOWidgetWrapper);
