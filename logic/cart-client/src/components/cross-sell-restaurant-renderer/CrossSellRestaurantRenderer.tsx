import React, { memo, useContext, useEffect, useRef, useState } from "react";
import { AnalyticsContext } from "@swiggy-private/checkout-core";
import { CrossSellRestaurant, CrossSellRestaurantShimmer } from "@swiggy-private/cart-ui";
import { UpdateProgressLoader } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { CartContext } from "@cart-client/contexts/CartContext";
import { CartSuggestionsContext } from "@cart-client/contexts/CartSuggestionsContext";
import { impressionMROCrossSellWidget } from "@cart-client/analytics/events/MROCrossSellRestaurant";
import { isMROFlow, isMROCrossSellEligibleSurface } from "@cart-client/helpers/MROFoodCart";
import { getSuggestionRestaurantDetails } from "@cart-client/helpers/CartSuggestions";
import { MRONativeLocalCart, NativeLocalCart } from "@swiggy-private/cart-types";

import { getCrossSellRestaurantProps } from "./helpers";
import { MRO_CROSS_SELL_CART_TYPE } from "./constants";
import { useCrossSellAddToMROCart } from "@cart-client/hooks/useCrossSellAddToMROCart";
import { useCrossSellAddToExistingMROCart } from "@cart-client/hooks/useCrossSellAddToExistingMROCart";
import { useCrossSellIntroLottie } from "@cart-client/hooks/useCrossSellIntroLottie";

const CrossSellRestaurantRenderer = ({ isCartV3 = false }: { isCartV3?: boolean }) => {
    const { cartSuggestionsState } = useContext(CartSuggestionsContext);
    const { isLoading, suggestion } = cartSuggestionsState;
    const { cartState } = useContext(CartContext);
    const { impressionEvent } = useContext(AnalyticsContext);

    // Frozen at mount: onAddClick flips the global x-cart-type header to MRO mid-flight, which
    // would otherwise swap the add-hook/destructure on the very next render and read a stale
    // isAddInProgress (the MRO hook's is just the shared updateCartInProgress, which the direct
    // BAU call never sets).
    const [isMROCart] = useState(isMROFlow());

    const isEligibleSurface = isMROCrossSellEligibleSurface();

    const localCart = isMROCart
        ? (cartState.localCart as MRONativeLocalCart | null)
        : (cartState.localCart as NativeLocalCart | null);

    const bauCartAdd = useCrossSellAddToMROCart(suggestion);
    const mroCartAdd = useCrossSellAddToExistingMROCart(suggestion);
    const { isAddInProgress, onAddClick } = isMROCart ? mroCartAdd : bauCartAdd;
    const crossSellRestaurantProps = getCrossSellRestaurantProps(suggestion);
    const hasCrossSellRestaurantProps = !isEmpty(crossSellRestaurantProps);
    // The intro lottie is capped once per session, regardless of which restaurant's cart is shown.
    const { shouldPlayIntroLottie, isIntroLottieSkipped, onIntroLottieComplete, onIntroLottieError } =
        useCrossSellIntroLottie(hasCrossSellRestaurantProps);

    // Impression fires once per distinct suggestion, not on every re-render (e.g. isAddInProgress
    // flips); a replaced suggestion gets its own impression.
    const lastImpressionIdentityRef = useRef("");
    const suggestionIdentity = `${getSuggestionRestaurantDetails(suggestion)?.restaurant_id ?? ""}:${suggestion?.item.item_id ?? ""}`;
    useEffect(() => {
        if (!hasCrossSellRestaurantProps || lastImpressionIdentityRef.current === suggestionIdentity) {
            return;
        }
        lastImpressionIdentityRef.current = suggestionIdentity;
        impressionMROCrossSellWidget(impressionEvent, {
            cartType: isMROCart ? MRO_CROSS_SELL_CART_TYPE.MRO : MRO_CROSS_SELL_CART_TYPE.NON_MRO,
            parentCartId: localCart?.cartId ?? localCart?.cart_id,
            originalCartId: localCart?.originalCartId,
            cartId: localCart?.cartId ?? localCart?.cart_id,
            restaurantId: getSuggestionRestaurantDetails(suggestion)?.restaurant_id,
            itemId: suggestion?.item.item_id,
        });
    }, [hasCrossSellRestaurantProps, impressionEvent, isMROCart, localCart, suggestion, suggestionIdentity]);

    const showAddLoader = !isMROCart && isAddInProgress;

    if (!isEligibleSurface) {
        return null;
    }

    // The BAU->MRO add bypasses doUpdateCart, so the shared updateCartInProgress overlay does not
    // fire; show the same blocking loader while the direct call + native write + redirect run.
    if (crossSellRestaurantProps) {
        return (
            <>
                {showAddLoader && <UpdateProgressLoader />}
                <CrossSellRestaurant
                    {...crossSellRestaurantProps}
                    shouldPlayIntroLottie={shouldPlayIntroLottie}
                    isIntroLottieSkipped={isIntroLottieSkipped}
                    onIntroLottieComplete={onIntroLottieComplete}
                    onIntroLottieError={onIntroLottieError}
                    isAddInProgress={isAddInProgress}
                    onAddClick={onAddClick}
                    isCartV3={isCartV3}
                />
            </>
        );
    }
    if (isLoading) {
        return <CrossSellRestaurantShimmer />;
    }
    // An add can outlive its card: a refetch that returns no card clears the suggestion while
    // the add call is still in flight — keep the blocking loader visible until it finishes.
    return showAddLoader ? <UpdateProgressLoader /> : null;
};

export default memo(CrossSellRestaurantRenderer);
