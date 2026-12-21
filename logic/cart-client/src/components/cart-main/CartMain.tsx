// deps
import React, { ReactElement, useContext, useMemo, useRef } from "react";

// internal-dep
import {
    CartOverlayActionProvider,
    CheckoutActionTypes,
    CheckoutContext,
    CheckoutRoute,
    isQuickCheckoutFlow,
} from "@swiggy-private/checkout-core";
import { RouteContext, RouteProps, ScreenTransition } from "@swiggy-private/core-ui";
import { RouteContextValue } from "@swiggy-private/core-ui";
import { useSyncSessionExpiredGuestCartRetryXp } from "@cart-client/hooks/useSyncSessionExpiredGuestCartRetryXp";

// components
import { CartContextProvider } from "@cart-client/components/cart-context-provider";
import { GiftingCartActionProvider } from "@cart-client/components/cart-action-provider/GiftingCartActionProvider";
import { MROFoodCartActionProvider } from "@cart-client/components/cart-action-provider/MROFoodCartActionProvider";
import { CartActionProvider } from "@cart-client/components/cart-action-provider";
import { GenericPaymentAlert } from "@cart-client/components/generic-alert";
import { CartAddressContextProvider } from "@cart-client/components/cart-address-context-provider/CartAddressContextProvider";
import { CrossSellM2ContextProvider } from "@cart-client/components/cross-sell-m2-context-provider/CrossSellM2ContextProvider";
import { CartSuggestionsContextProvider } from "@cart-client/components/cart-suggestions-context-provider/CartSuggestionsContextProvider";
import { CartToastContextProvider } from "@cart-client/components/cart-toast-context-provider/CartToastContextProvider";
import { CartIPLSwiggySixesProviderWrapper } from "@cart-client/components/ipl-swiggy-sixes-provider-wrapper";
import { AnalyticsOverrideProvider } from "@cart-client/components/analytics-override-provider/AnalyticsOverrideProvider";
import { CookingInstructionsFocusContextProvider } from "@cart-client/components/cooking-instructions-focus-context-provider";
import { FreeCashRemovalPopupContextProvider } from "@cart-client/components/free-cash-removal-popup-context-provider/FreeCashRemovalPopupContextProvider";
import { PnrDataContextProvider } from "@cart-client/components/pnr-data-context-provider/PnrDataContextProvider";

// helpers
import { CartFlowContextProvider } from "@cart-client/components/cart-flow-context-provider";
import { getCartSource } from "@cart-client/components/cart-main/helpers";

// constants
import { INTERNAL_CART_SOURCE } from "@cart-client/interfaces/Cart";
import { QuickCheckoutContextProvider } from "../quick-checkout-context-provider/QuickCheckoutContextProvider";

export function CartMain(props: RouteProps<CheckoutRoute>): ReactElement {
    useSyncSessionExpiredGuestCartRetryXp();
    const { checkoutState } = useContext(CheckoutContext);
    const { isForward, notifyTransitionComplete, notifyTransitionExit, transitionMode } = useContext(
        RouteContext,
    ) as RouteContextValue<CheckoutRoute>;
    const cartInternalSourceRef = useRef<INTERNAL_CART_SOURCE>(getCartSource(checkoutState));

    const children =
        Array.isArray(props.children) && props.children.length === 1 ? (
            <ScreenTransition
                forward={isForward}
                transitionMode={transitionMode}
                onEntered={notifyTransitionComplete}
                onExited={notifyTransitionExit}
                ignoreBubbledTransitionEnd={isQuickCheckoutFlow()}
            >
                {props.children[0]}
            </ScreenTransition>
        ) : (
            props.children
        );

    const DynamicCartActionProvider = useMemo(() => {
        switch (cartInternalSourceRef.current) {
            case INTERNAL_CART_SOURCE.GIFTING:
                return GiftingCartActionProvider;
            case INTERNAL_CART_SOURCE.QUICK_CHECKOUT:
            case INTERNAL_CART_SOURCE.MRO_FOOD:
                return MROFoodCartActionProvider;
            default:
                return CartActionProvider;
        }
    }, []);

    return (
        <CartFlowContextProvider>
            <AnalyticsOverrideProvider>
                <CartContextProvider>
                    <CartOverlayActionProvider>
                        <CrossSellM2ContextProvider>
                            <CartSuggestionsContextProvider>
                                <CartToastContextProvider>
                                    <QuickCheckoutContextProvider>
                                        <DynamicCartActionProvider>
                                            <CartAddressContextProvider>
                                                <CartIPLSwiggySixesProviderWrapper>
                                                    <CookingInstructionsFocusContextProvider>
                                                        <FreeCashRemovalPopupContextProvider>
                                                            <PnrDataContextProvider>
                                                                {children}
                                                                {checkoutState.type ===
                                                                    CheckoutActionTypes.GENERIC_PAYMENT_ALERT && (
                                                                    <GenericPaymentAlert {...checkoutState.payload} />
                                                                )}
                                                            </PnrDataContextProvider>
                                                        </FreeCashRemovalPopupContextProvider>
                                                    </CookingInstructionsFocusContextProvider>
                                                </CartIPLSwiggySixesProviderWrapper>
                                            </CartAddressContextProvider>
                                        </DynamicCartActionProvider>
                                    </QuickCheckoutContextProvider>
                                </CartToastContextProvider>
                            </CartSuggestionsContextProvider>
                        </CrossSellM2ContextProvider>
                    </CartOverlayActionProvider>
                </CartContextProvider>
            </AnalyticsOverrideProvider>
        </CartFlowContextProvider>
    );
}
