/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable max-lines */

// deps
import React, { memo, useCallback, useContext, useEffect, useMemo, useState } from "react";

// internal-deps
import { useEffectOnce, LocalStorage, RouteProps, ElementObserver } from "@swiggy-private/core-ui";
import { CART_STATUS_CODES } from "@swiggy-private/cart-ui";
import { TDSuccessCardType } from "@swiggy-private/cart-types";
import {
    GlobalHeaderState,
    SwgyHeaderKeysList,
    AnalyticsContext,
    CheckoutContext,
    CheckoutActionTypes,
    CheckoutRoute,
    getBridgeSdk,
    UserContext,
    getUserFromUserContextValue,
    GroupOrderCartContext,
    goToHome,
} from "@swiggy-private/checkout-core";
import { getNestedValue, isEmpty } from "@swiggy-private/js-utils";

//styles
import { CornerWrapper, RadialElement, ObserverNoWidthStyles, MarginBottomDiv } from "./styles";

// components
import CartUIWrapper from "./cart-ui-wrapper";
import CartLoaderAndErrorRenderer from "./CartLoaderAndError";
import ToingCartBody from "./toing-cart-body";

// constants
import { TD_COUPON_MODAL } from "@cart-client/constants/Coupon";
import { CART_ELEMENT_IDS } from "@cart-client/components/cart-renderer/constants";

// helpers
import {
    getCartItemsCount,
    getRestaurantName,
    getRestaurantId,
    getSavingsBannerData,
    getQFoodSLA,
    getCartId,
    getTradeDiscountCouponCardUI,
    isCartEmpty,
} from "@cart-client/helpers/Cart";
import { isToingRtbXp } from "@cart-client/helpers/ToingHeader";
import { isClosingTimeAvailable, setClosingTimeInStorage } from "@cart-client/helpers/TimerOnCart";
import { isTurboPaymentEnabled } from "@cart-client/helpers/TurboPayment";
import { randomStringIdGenerator } from "@swiggy-private/core-ui";
import { syncCartAddressHeaders } from "@cart-client/helpers/Header";
import { isUserLoggedIn } from "@cart-client/helpers/User";
import { logCartViewedEvent } from "@cart-client/helpers/Clevertap";
import { recordCartPercievedTime } from "@cart-client/helpers/Metric";
import { isOnTimeCart } from "@cart-client/helpers/CartItemRenderer";
import { handleEmptyCartOnLoad } from "@cart-client/helpers/EmptyCart";

// hooks
import useFetchCart from "@cart-client/hooks/useFetchCart";
import { useCartToast } from "@cart-client/hooks/useCartToast";
import { useFetchAddressOnClick } from "@cart-client/hooks/useFetchAddressOnClick";
import { useCartRendererAnalytics } from "@cart-client/hooks/useCartRenderedAnalytics";
import { useCartRendererXP } from "@cart-client/hooks/useCartRendererXP";
import { useIPLSwiggySixesCartCroutonAndUpdates } from "@cart-client/hooks/useIPLSwiggySixesCartCroutonAndUpdates";
import { useIPLSwiggySixesTimerCrouton } from "@cart-client/hooks/useIPLSwiggySixesTimerCrouton";
import { usePrefetchToingLottie } from "@cart-client/hooks/usePrefetchToingLottie";
import { useRefreshMenu } from "@cart-client/hooks/useRefreshMenu";
import { usePrefetchToingPriceComparisonLotties } from "@cart-client/hooks/usePrefetchToingPriceComparisonLotties";
import { useGenericCrouton } from "@cart-client/hooks/useGenericCrouton";
import useToingPopup from "@cart-client/hooks/useToingPopup";
import useToingPriceComparison from "@cart-client/hooks/useToingPriceComparison/useToingPriceComparison";
import usePreOrderAddressBorderAnimation from "@cart-client/hooks/usePreOrderAddressBorderAnimation";
// reducers
import { CartActionTypes } from "@cart-client/reducers/CartReducer";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

//analytics
import { onWebcartUpdateImpression } from "@cart-client/analytics/events";
import useAutoApplyCallout from "@cart-client/hooks/useAutoApplyCallout";

// interfaces
import { useOfoWidgetData } from "@cart-client/hooks/useOfoWidgetData";
import { getPreOrderData, isPreOrderEnabled } from "@cart-client/helpers/PreOrder";
import { TurboPaymentMethodContextProvider } from "@cart-client/components/turbo-payment-method-context-provider";

function ToingCartRenderer(_props: RouteProps<CheckoutRoute>): React.ReactElement {
    const [intialCartLoaded, setInitalCartLoaded] = useState(false);
    const { loading, localCartState, reviewedCartState, error: cartApiError } = useFetchCart();
    const { cartState, setCartState } = useContext(CartContext);
    const { impressionEvent } = useContext(AnalyticsContext);
    const { checkoutState } = useContext(CheckoutContext);
    const { user: userContextValue } = useContext(UserContext);
    const { state: groupCartState, isGroupCartFlow } = useContext(GroupOrderCartContext);
    const user = useMemo(() => getUserFromUserContextValue(userContextValue), [userContextValue]);

    const [isTurboPayWidgetHidden, setIsTurboPayWidgetHidden] = useState(false);

    const { reviewedCart: cartResponse } = cartState;
    const isRtbXpEnabled = useMemo(() => isToingRtbXp(cartResponse), [cartResponse]);
    const { cartFeedbackXP, valueDrivenCrossSellXPVariant, porFlowXP } = useCartRendererXP(cartResponse);

    const rendererAnalytics = useCartRendererAnalytics(cartResponse);
    usePrefetchToingLottie(isPreOrderEnabled(cartResponse));
    useRefreshMenu({
        isRefreshMenu: cartResponse?.data?.refresh_menu_flag,
        restaurantId: getRestaurantId(cartResponse),
    });

    const [isCroutonVisible, setIsCroutonVisible] = useState(false);

    const setCroutonVisibility = useCallback((croutonVisibility: boolean) => {
        setIsCroutonVisible(croutonVisibility);
    }, []);

    useEffect(() => {
        setIsTurboPayWidgetHidden(false);
    }, [cartState.uniqueIdForCart]);

    const { croutonData, allowIPLCroutonOverRestaurantTimer } = useIPLSwiggySixesCartCroutonAndUpdates({
        cartResponse,
    });
    useIPLSwiggySixesTimerCrouton({ croutonData, setCroutonVisibility });

    const { toggleCouponModal } = useContext(UpdateCartContext);

    const showCartToast = useCartToast(cartResponse, isCroutonVisible);
    const autoApplyCallout = useAutoApplyCallout(cartResponse, toggleCouponModal);

    const toingPopup = useToingPopup();
    const borderAnimation = usePreOrderAddressBorderAnimation();

    const priceComparison = useToingPriceComparison();
    const { openHalfCard, presignedData, priceComparisonData, isFreeCashApplicable } = priceComparison;

    usePrefetchToingPriceComparisonLotties(priceComparisonData);

    const isCartStatusSuccess = useMemo(
        () => cartResponse?.statusCode === CART_STATUS_CODES.SUCCESS,
        [cartResponse?.statusCode],
    );

    const { displayAddressList, goToSelectAddress, selectedAddress } = useFetchAddressOnClick(
        cartResponse?.data?.cart_total,
        cartResponse?.data?.addresses,
        isCartStatusSuccess,
    );

    const qFoodSLA = useMemo(() => getQFoodSLA(cartResponse), [cartResponse]);
    const userLoggedIn = isUserLoggedIn();

    const tradeDiscountCouponInfo = getTradeDiscountCouponCardUI(cartResponse);

    const isFromBottomBar = GlobalHeaderState.getHeader(SwgyHeaderKeysList.isFromBottomBar) === "true";

    const isValueMeal = tradeDiscountCouponInfo?.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_VALUE_MEALS;
    const disableRedirectionToMenu = isValueMeal;

    const tDCouponModal = LocalStorage.getItem<{ [key: string]: string }>(TD_COUPON_MODAL.TD_COUPON_MODAL);
    const [showTradeDiscountCoupon, setShowTradeDiscountCoupon] = useState(false);
    const onClickTDCouponModal = useCallback(() => {
        setShowTradeDiscountCoupon(false);
        LocalStorage.setItem(TD_COUPON_MODAL.TD_COUPON_MODAL, {
            restaurantId: getRestaurantId(cartResponse),
            savings: tradeDiscountCouponInfo?.savings || "",
        });
    }, [cartResponse, tradeDiscountCouponInfo?.savings]);

    useEffect(() => {
        if (
            !isEmpty(tradeDiscountCouponInfo) &&
            (tDCouponModal?.restaurantId !== getRestaurantId(cartResponse) ||
                tDCouponModal?.savings !== tradeDiscountCouponInfo?.savings)
        )
            setShowTradeDiscountCoupon(true);
    }, [cartResponse, tDCouponModal, tradeDiscountCouponInfo]);
    // Only show timer if servecieable, bcz backend always sends the time even in error cases.
    // special handling for IPL crouton case where it might take priority when ipl timer < restaurant timer
    const canShowTimer =
        cartResponse?.statusCode === 0 && isClosingTimeAvailable(cartResponse) && !allowIPLCroutonOverRestaurantTimer;

    // Enable Deal Rush and other generic croutons in Toing cart
    useGenericCrouton({ setCroutonVisibility, canShowTimer, uploadId: presignedData?.request_id });

    const savingsBannerData = getSavingsBannerData(cartResponse);
    const preOrderData = getPreOrderData(cartResponse);

    const ofoWidget = useOfoWidgetData({
        selectedAddress,
        localCartState,
    });

    const [isPageScrolled, setPageScrolled] = useState(false);

    useEffect(() => {
        // set closing time in storage
        setClosingTimeInStorage(cartResponse);
    }, [cartResponse]);

    const turboPaymentEnabled = useMemo(() => {
        return isTurboPaymentEnabled(cartResponse, isTurboPayWidgetHidden);
    }, [cartResponse, isTurboPayWidgetHidden]);

    useEffect(() => {
        if (!loading && reviewedCartState != null && intialCartLoaded === false) {
            const payload = {
                uniqueIdForCart: randomStringIdGenerator(),
                localCart: localCartState,
                reviewedCart: reviewedCartState,
            };

            // log clevertap event for cart viewed
            logCartViewedEvent(reviewedCartState);

            recordCartPercievedTime();

            // update cart state
            setCartState({ type: CartActionTypes.UPDATE_CART, payload });
            setInitalCartLoaded(true);
        }
    }, [localCartState, reviewedCartState, loading, setCartState, user, intialCartLoaded]);

    useEffectOnce(() => {
        if (isFromBottomBar) {
            getBridgeSdk().toggleNativeBottombar({
                show: true,
            });
        }
    });

    const showAddressWidgetTop = useMemo(() => userLoggedIn && selectedAddress, [userLoggedIn, selectedAddress]);

    const setScrolledState = useCallback(() => {
        setPageScrolled(true);
    }, []);

    const unsetScrolledState = useCallback(() => {
        setPageScrolled(false);
    }, []);

    useEffect(() => {
        if (checkoutState.type !== CheckoutActionTypes.SHOW_CART) {
            return;
        }

        if (turboPaymentEnabled) {
            const cartId = cartResponse?.data?.cartId || "";
            const addressId = cartResponse?.data?.address_id || "";

            syncCartAddressHeaders({ cartId, addressId });
        }
    }, [cartResponse?.data?.address_id, cartResponse?.data?.cartId, turboPaymentEnabled, checkoutState]);

    useEffect(() => {
        if (cartResponse && cartResponse?.data) {
            const cartId = cartResponse?.data?.cartId || "";
            onWebcartUpdateImpression(impressionEvent, {
                cartId,
                restaurantId: getRestaurantId(cartResponse),
                cartTotal: cartResponse?.data.cart_total,
                couponCode: cartResponse?.data?.coupon_code,
                couponApplied: !!cartState.localCart?.isCouponValid,
                turboPaymentEnabled,
                xpValues: JSON.stringify(cartResponse?.data.XPData),
                groupCartId: groupCartState?.data?.group_cart_id,
            });
        }
    }, [
        cartResponse,
        cartResponse?.data,
        cartState.localCart?.isCouponValid,
        groupCartState.data?.group_cart_id,
        impressionEvent,
        isGroupCartFlow,
        turboPaymentEnabled,
    ]);

    const isEmptyCart = useMemo(() => cartResponse?.data && isCartEmpty(cartResponse.data), [cartResponse?.data]);

    const lootDealPreOrderRtbBanner = getNestedValue(
        cartResponse,
        "data.cartFooterDetails.lootDealPreOrderRtbBanner",
        "",
    );
    const hasToingFooterBanner = !isEmpty(lootDealPreOrderRtbBanner);

    useEffect(() => {
        if (isEmptyCart) {
            getBridgeSdk().clearLocalCart({
                tenant: {
                    marketplaceBusinessline: "Regular",
                    marketplaceCategory: "Food",
                    marketplaceId: 1,
                },
            });

            handleEmptyCartOnLoad();
        }
    }, [isEmptyCart]);

    if (isEmptyCart) {
        return <></>;
    }

    if (isEmpty(cartResponse) || isEmpty(cartResponse?.data)) {
        return (
            <CartLoaderAndErrorRenderer
                disableRedirectionToMenu={disableRedirectionToMenu}
                loading={loading}
                cartApiError={cartApiError}
            />
        );
    }

    return (
        <TurboPaymentMethodContextProvider>
            <CartUIWrapper
                disableRedirectionToMenu={disableRedirectionToMenu}
                isFreeCashApplicable={isFreeCashApplicable}
                containerId={CART_ELEMENT_IDS.CART_RENDERER_CONTAINER_ID}
                showCartFeedback={cartFeedbackXP}
                statusCode={cartResponse.statusCode}
                restaurantName={getRestaurantName(cartResponse)}
                cartId={getCartId(cartResponse)}
                restaurantId={getRestaurantId(cartResponse)}
                itemCount={getCartItemsCount(cartResponse)}
                isPageScrolled={isPageScrolled}
                selectedAddress={selectedAddress}
                onAddressDropdownClick={goToSelectAddress}
                qFoodSLA={qFoodSLA}
                showAddressWidgetTop={!!showAddressWidgetTop}
                showGreenSubtitle={isOnTimeCart(cartResponse?.data?.promises)}
                isSavingsBannerExist={!isEmpty(savingsBannerData)}
                goToHome={goToHome}
                openHalfCard={openHalfCard}
                uploadId={presignedData?.request_id}
                preOrderData={preOrderData}
                hasToingFooterBanner={hasToingFooterBanner}
            >
                {!isEmpty(preOrderData) && (
                    <>
                        <CornerWrapper>
                            <RadialElement $isLeft />
                        </CornerWrapper>
                        <CornerWrapper $isRight>
                            <RadialElement $isRight />
                        </CornerWrapper>
                    </>
                )}
                <ElementObserver
                    onViewEnter={unsetScrolledState}
                    observerStyle={ObserverNoWidthStyles}
                    onViewExit={setScrolledState}
                >
                    <MarginBottomDiv />
                </ElementObserver>
                <ToingCartBody
                    cartResponse={cartResponse}
                    cartData={cartResponse.data}
                    preOrderData={preOrderData}
                    isRtbXpEnabled={isRtbXpEnabled}
                    userLoggedIn={userLoggedIn}
                    selectedAddress={selectedAddress}
                    goToSelectAddress={goToSelectAddress}
                    displayAddressList={displayAddressList}
                    valueDrivenCrossSellXPVariant={valueDrivenCrossSellXPVariant}
                    porFlowXP={porFlowXP}
                    savingsBannerData={savingsBannerData}
                    qFoodSLA={qFoodSLA}
                    isValueMeal={isValueMeal}
                    tradeDiscountCouponInfo={tradeDiscountCouponInfo}
                    showTradeDiscountCoupon={showTradeDiscountCoupon}
                    onClickTDCouponModal={onClickTDCouponModal}
                    canShowTimer={canShowTimer}
                    isCroutonVisible={isCroutonVisible}
                    setCroutonVisibility={setCroutonVisibility}
                    showCartToast={showCartToast}
                    turboPaymentEnabled={turboPaymentEnabled}
                    setIsTurboPayWidgetHidden={setIsTurboPayWidgetHidden}
                    ofoWidget={ofoWidget}
                    autoApplyCallout={autoApplyCallout}
                    rendererAnalytics={rendererAnalytics}
                    toingPopup={toingPopup}
                    borderAnimation={borderAnimation}
                    priceComparison={priceComparison}
                    hasToingFooterBanner={hasToingFooterBanner}
                />
            </CartUIWrapper>
        </TurboPaymentMethodContextProvider>
    );
}

export default memo(ToingCartRenderer);
