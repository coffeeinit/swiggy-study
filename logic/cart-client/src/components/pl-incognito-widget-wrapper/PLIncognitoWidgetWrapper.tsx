// deps
import React, { memo, useCallback, useContext, useEffect, useMemo } from "react";

// components
import { PLIncognitoWidget } from "@swiggy-private/cart-ui";

// helpers
import { ErrorBoundary } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { getCartId } from "@cart-client/helpers/Cart";
import { getPLIncognitoDetails } from "@cart-client/helpers/PLIncognito";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

// analytics
import { useIncognitoModeAnalytics } from "@cart-client/hooks/useIncognitoModeAnalytics";

// types
import { ReviewedCartApiResponse } from "@swiggy-private/cart-types";

const PLIncognitoWidgetWrapper = () => {
    const {
        cartState: { reviewedCart: cartResponse, localCart },
    } = useContext(CartContext);
    const { doUpdateCart } = useContext(UpdateCartContext);

    const details = useMemo(
        () => getPLIncognitoDetails(cartResponse?.data as ReviewedCartApiResponse),
        [cartResponse?.data],
    );
    const isEnabled = useMemo(
        () => Boolean(cartResponse?.data?.is_incognito_cart),
        [cartResponse?.data?.is_incognito_cart],
    );
    const cartId = getCartId(cartResponse) || "";

    const { onClickToggleHandler, onImpressionToggleSwitch } = useIncognitoModeAnalytics(cartId);

    const handleToggle = useCallback(
        (nextEnabled: boolean) => {
            if (isEmpty(localCart)) {
                return;
            }
            onClickToggleHandler(isEnabled);
            // eslint-disable-next-line @typescript-eslint/naming-convention
            doUpdateCart({ ...localCart, is_incognito_cart: nextEnabled });
        },
        [doUpdateCart, isEnabled, localCart, onClickToggleHandler],
    );

    const isSwitchVisible = !isEmpty(details?.title);

    const handleImpression = useCallback(() => {
        onImpressionToggleSwitch(isEnabled);
    }, [isEnabled, onImpressionToggleSwitch]);

    useEffect(() => {
        if (!isSwitchVisible) {
            return;
        }
        handleImpression();
    }, [isSwitchVisible, cartId, isEnabled, handleImpression]);

    if (!isSwitchVisible) {
        return null;
    }

    return (
        <ErrorBoundary errorContent={null}>
            <PLIncognitoWidget details={details} isEnabled={isEnabled} onToggle={handleToggle} />
        </ErrorBoundary>
    );
};

export default memo(PLIncognitoWidgetWrapper);
