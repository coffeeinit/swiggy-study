/* eslint-disable max-lines */

// deps
import React, { useCallback, useContext, useMemo, useRef } from "react";

// internal-deps
import {
    CancellationPolicyWidget,
    clearTimerFromStorage,
    LocalStorage,
    LOCAL_STORAGE_KEYS,
    scrollElementIntoViewWithOffset,
    Source,
    UpdateProgressLoader,
} from "@swiggy-private/core-ui";
import {
    CartPreOrderAddressWidget,
    CouponModalWrapper,
    DelightPopup,
    EditNumberWidget,
    FreeCashRemovalPopup,
    GenericCartToast,
    ToingFooterBanner,
    ToingPopup,
} from "@swiggy-private/cart-ui";
import {
    CouponConfetti,
    FreeCashRemovalPopupVariant,
    PC_HALFCARD_STATES,
    ValueDrivenCrossSellXP,
} from "@swiggy-private/cart-types";
import {
    AnalyticsContext,
    CheckoutActionTypes,
    CheckoutContext,
    CouponPageType,
    GlobalHeaderState,
    GroupOrderCartContext,
    NEWRELIC_TABLES,
    recordNREvent,
    SwgyHeaderKeysList,
    VisualEffectContext,
} from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

// styles
import { OfoWidgetContainer } from "../styles";

// components
import { AddressListManager } from "@cart-client/components/address-list-manager";
import { CartFooter } from "@cart-client/components/cart-footer";
import { CartTimerWrapper } from "@cart-client/components/cart-timer-wrapper";
import { CartWidgetRenderer } from "@cart-client/components/cart-widget-renderer";
import GenericCroutonWrapper from "@cart-client/components/generic-crouton-wrapper/GenericCroutonWrapper";
import { CartStressCommsWrapper } from "@cart-client/components/stress-comms-wrapper";
import ToingPriceComparisonHalfCard from "../../toing-price-comparison-halfcard/ToingPriceComparisonHalfCard";

// constants
import { confettiMapping } from "@cart-client/constants/Coupon";
import {
    CART_ELEMENT_IDS,
    SCROLL_MARGIN_TOP_WITH_SAVING_BANNER,
    SCROLL_MARGIN_TOP_WITHOUT_BANNER,
} from "@cart-client/components/cart-renderer/constants";

// helpers
import {
    getCouponErrorCard,
    getMenuItems,
    getRestaurantName,
    getUnServiceableItemsCount,
    handleAddMoreItemsClick,
    isPORV2Flow,
} from "@cart-client/helpers/Cart";
import { isBulkOrder } from "@cart-client/helpers/BulkOrder";
import { isItemExceededLimitMessageExists } from "@cart-client/helpers/CartItemRenderer";
import { updateStatusBarCleanup } from "@cart-client/helpers/IncognitoCartHelper";

// hooks
import useCartPayment from "@cart-client/hooks/useCartPayment";
import { useCrossSellAnalytics } from "@cart-client/hooks/useCrossSellAnalytics";

// contexts
import { CartToastContext } from "@cart-client/contexts/CartToastContext";
import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";
import { useFreeCashRemovalPopup } from "@cart-client/contexts/FreeCashRemovalPopupContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

// analytics
import {
    clickAddMoreItemsCta,
    clickCartHeaderDropdown,
    clickViewDetailedBill,
    impressionCancellationPolicyWidget,
    impressionCartHeader,
} from "@cart-client/analytics/events";

// interfaces
import { IToingCartBodyProps } from "./types";
import { impressionSla } from "@cart-client/analytics/events/Toing";

function ToingCartBody({
    cartResponse,
    cartData,
    preOrderData,
    isRtbXpEnabled,
    userLoggedIn,
    selectedAddress,
    goToSelectAddress,
    displayAddressList,
    valueDrivenCrossSellXPVariant,
    porFlowXP,
    savingsBannerData,
    qFoodSLA,
    isValueMeal,
    tradeDiscountCouponInfo,
    showTradeDiscountCoupon,
    onClickTDCouponModal,
    canShowTimer,
    isCroutonVisible,
    setCroutonVisibility,
    showCartToast,
    turboPaymentEnabled,
    setIsTurboPayWidgetHidden,
    ofoWidget,
    autoApplyCallout,
    rendererAnalytics,
    toingPopup,
    borderAnimation,
    priceComparison,
    hasToingFooterBanner,
}: IToingCartBodyProps): React.ReactElement {
    const { clickEvent, impressionEvent } = useContext(AnalyticsContext);
    const { setCheckoutState } = useContext(CheckoutContext);
    const { resetCouponListingPage } = useContext(CouponListingContext);
    const { showConfetti } = useContext(VisualEffectContext);
    const { state: groupCartState, isGroupCartFlow } = useContext(GroupOrderCartContext);
    const { updateCartInProgress, reloadCart, showCouponModal, toggleCouponModal, showPendingDiscountingComms } =
        useContext(UpdateCartContext);
    const { cartToastData } = useContext(CartToastContext);

    const { canPlaceOrderFromCart, onMakePayment } = useCartPayment();
    const { popupConfig, showPopup, hidePopup } = useFreeCashRemovalPopup();
    const { onClickAddMoreAndSaveMore } = useCrossSellAnalytics(cartResponse);

    const { canShowOFOWidget, ...ofowidgetData } = ofoWidget;
    const {
        showDelightPopup,
        couponSuccessData,
        isCouponAutoApplied,
        tradeDiscountSuccessInfo,
        handleCloseDelightPopup,
    } = autoApplyCallout;
    const {
        impressionAutoApplyCouponPopup,
        impressionOffercashSuccessPopup,
        impressionDelightPopup,
        onClickCloseDelightPopup,
        onTimerLoad,
        onClickCouponSavingsPopup,
        onClickCouponSavingsPopupWithPOR,
        onImpressionMoreOffersStrip,
        onClickMoreOffersStrip,
        onClickCouponMaxSavingsPopup,
    } = rendererAnalytics;
    const { showToingPopup, handleToingPopupClose, onImpressionToingPopup } = toingPopup;
    const { showBorderAnimation, onBorderAnimationEnd } = borderAnimation;
    const {
        pcHalfCardState,
        closeHalfCard,
        closeHalfCardSilent,
        submitImage,
        isHalfCardOpen,
        presignedData,
        updatePcHalfCardState,
        priceComparisonData,
        isFreeCashApplicable,
        totalSavings,
    } = priceComparison;

    const makePaymentButtonRef = useRef<HTMLDivElement>(null);
    const planAddedRef = useRef<HTMLDivElement>(null);
    const isFromBottomBar = GlobalHeaderState.getHeader(SwgyHeaderKeysList.isFromBottomBar) === "true";
    const sessionId = GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid) || "0";
    const showCouponConfetti = LocalStorage.getItem(LOCAL_STORAGE_KEYS.COUPON_CONFETTI_SHOWN) !== sessionId;

    const couponErrorData = getCouponErrorCard(cartData);
    const isNewPORFlow = isPORV2Flow(porFlowXP);

    const onImpressionCartHeader = useCallback(() => {
        impressionCartHeader(impressionEvent);
    }, [impressionEvent]);

    const onClickCartHeaderDropdown = useCallback(() => {
        clickCartHeaderDropdown(clickEvent);
    }, [clickEvent]);

    const showFooterOverHalfCard = useMemo(() => {
        return (
            isHalfCardOpen &&
            pcHalfCardState === PC_HALFCARD_STATES.SUCCESS &&
            isEmpty(priceComparisonData?.rejection_state_halfcard_data)
        );
    }, [isHalfCardOpen, pcHalfCardState, priceComparisonData]);

    const canShowFooterCrouton = useMemo(
        () => !canShowTimer && !isItemExceededLimitMessageExists(cartResponse),
        [canShowTimer, cartResponse],
    );

    const onTimerEnd = useCallback(async () => {
        clearTimerFromStorage();
        reloadCart();
        recordNREvent({ eventType: NEWRELIC_TABLES.TIMER_END_UPDATE_CART_CALLED });
    }, [reloadCart]);

    const handleCartModalClose = useCallback(() => {
        toggleCouponModal();
        if (showCouponModal) {
            showPendingDiscountingComms();
        }
    }, [toggleCouponModal, showCouponModal, showPendingDiscountingComms]);

    const viewDetailedBill = useCallback(() => {
        clickViewDetailedBill(cartResponse?.data?.cart_total ?? 0, clickEvent);
        scrollElementIntoViewWithOffset(
            CART_ELEMENT_IDS.BILL_DETAILS_CONTAINER,
            isEmpty(savingsBannerData) ? SCROLL_MARGIN_TOP_WITHOUT_BANNER : SCROLL_MARGIN_TOP_WITH_SAVING_BANNER,
            true,
            CART_ELEMENT_IDS.CART_RENDERER_CONTAINER_SELECTOR,
        );
    }, [cartResponse, clickEvent, savingsBannerData]);

    const isBulkOrderFn = useMemo(() => {
        return isBulkOrder(cartResponse);
    }, [cartResponse]);

    const navigateToMenu = useCallback(() => {
        const cartId = String(cartResponse?.data?.cartId ?? "");
        if (valueDrivenCrossSellXPVariant === ValueDrivenCrossSellXP.ADD_MORE_ITEMS_TEXT) {
            onClickAddMoreAndSaveMore(false);
        } else {
            clickAddMoreItemsCta(clickEvent, cartId);
        }
        updateStatusBarCleanup();
        handleAddMoreItemsClick({ isGroupCartFlow, isFromBottomBar, groupCartState, cartResponse });
    }, [
        cartResponse,
        clickEvent,
        groupCartState,
        isFromBottomBar,
        isGroupCartFlow,
        onClickAddMoreAndSaveMore,
        valueDrivenCrossSellXPVariant,
    ]);

    const onImpressionSla = useCallback(() => {
        impressionSla({
            impressionEvent,
            sla: preOrderData?.delivery_slot_info ?? "",
            originalCartId: cartResponse?.data?.originalCartId,
            cartId: cartResponse?.data?.cartId,
            addressId: cartResponse?.data?.address_id,
        });
    }, [
        impressionEvent,
        preOrderData?.delivery_slot_info,
        cartResponse?.data?.originalCartId,
        cartResponse?.data?.cartId,
        cartResponse?.data?.address_id,
    ]);

    const goToMenu = useCallback(() => {
        if (isFreeCashApplicable) {
            showPopup({
                variant: FreeCashRemovalPopupVariant.MENU_NAVIGATION,
                onPrimaryClick: () => {
                    hidePopup();
                    navigateToMenu();
                },
                onSecondaryClick: hidePopup,
                analyticsParams: {
                    warningTrigger: "menu_navigation",
                },
            });
            return;
        }
        navigateToMenu();
    }, [isFreeCashApplicable, showPopup, hidePopup, navigateToMenu]);

    const triggerCouponConfetti = useCallback(
        (type: CouponConfetti) => {
            switch (type) {
                case CouponConfetti.TOP_UP:
                    showConfetti(confettiMapping.CONFETTI_TYPE_TOP_UP);
                    LocalStorage.setItem(LOCAL_STORAGE_KEYS.COUPON_CONFETTI_SHOWN, sessionId);
                    break;
                case CouponConfetti.AUTO_APPLY:
                    showConfetti(confettiMapping.CONFETTI_TYPE_AUTO_APPLY);
                    LocalStorage.setItem(LOCAL_STORAGE_KEYS.COUPON_CONFETTI_SHOWN, sessionId);
                    break;
                case CouponConfetti.INVALID:
                default:
                    break;
            }
        },
        [showConfetti, sessionId],
    );

    const goToCouponListing = useCallback(
        (couponListingType: CouponPageType) => {
            resetCouponListingPage();

            setCheckoutState({
                type: CheckoutActionTypes.SHOW_COUPON_LISTING,
                payload: {
                    couponListingLaunchTimestamp: Date.now(),
                    couponListingType,
                },
            });
        },
        [resetCouponListingPage, setCheckoutState],
    );

    const handleViewEnter = useCallback(() => {
        impressionCancellationPolicyWidget({ impressionEvent, cartId: cartResponse?.data?.cartId });
    }, [impressionEvent, cartResponse?.data?.cartId]);

    return (
        <div>
            {!isEmpty(preOrderData) && (
                <CartPreOrderAddressWidget
                    restaurantName={getRestaurantName(cartResponse)}
                    selectedAddress={selectedAddress}
                    onAddressDropdownClick={goToSelectAddress}
                    handleRestaurantNameClick={() => {
                        navigateToMenu();
                    }}
                    onImpressionCartHeaderContent={onImpressionCartHeader}
                    onClickCartHeaderDropdown={onClickCartHeaderDropdown}
                    showAddressNudgeIcon={false}
                    isRtbXpEnabled={isRtbXpEnabled}
                    preOrderData={preOrderData}
                    userLoggedIn={userLoggedIn}
                    showBorderAnimation={showBorderAnimation}
                    onBorderAnimationEnd={onBorderAnimationEnd}
                    onImpressionSla={onImpressionSla}
                />
            )}
            {canShowOFOWidget && (
                <OfoWidgetContainer>
                    <EditNumberWidget {...ofowidgetData} />
                </OfoWidgetContainer>
            )}
            {(showCouponModal || showTradeDiscountCoupon) && (
                <CouponModalWrapper
                    couponErrorData={couponErrorData}
                    couponSuccessData={couponSuccessData}
                    closeModal={handleCartModalClose}
                    onClickCouponSavingsPopup={onClickCouponSavingsPopup}
                    onClickCouponSavingsPopupWithPOR={onClickCouponSavingsPopupWithPOR}
                    triggerConfettiByType={triggerCouponConfetti}
                    isCouponAutoApplied={isCouponAutoApplied}
                    impressionAutoApplyCouponPopup={impressionAutoApplyCouponPopup}
                    impressionOffercashSuccessPopup={impressionOffercashSuccessPopup}
                    showCouponConfetti={showCouponConfetti}
                    tradeDiscountCouponInfo={tradeDiscountCouponInfo}
                    onClickTDCouponModal={onClickTDCouponModal}
                    isNewPORFlow={isNewPORFlow}
                    goToCouponListing={goToCouponListing}
                    onImpressionMoreOffersStrip={onImpressionMoreOffersStrip}
                    onClickMoreOffersStrip={onClickMoreOffersStrip}
                    onClickCouponMaxSavingsPopup={onClickCouponMaxSavingsPopup}
                />
            )}
            {showDelightPopup && !isEmpty(tradeDiscountSuccessInfo) && (
                <DelightPopup
                    data={tradeDiscountSuccessInfo}
                    closeModal={handleCloseDelightPopup}
                    onImpressionDelightPopup={impressionDelightPopup}
                    onClickCloseDelightPopup={onClickCloseDelightPopup}
                    isToingCart
                />
            )}
            {showToingPopup && isEmpty(tradeDiscountSuccessInfo) && (
                <ToingPopup closeModal={handleToingPopupClose} onImpressionToingPopup={onImpressionToingPopup} />
            )}
            {popupConfig && (
                <FreeCashRemovalPopup
                    variant={popupConfig.variant}
                    closeModal={hidePopup}
                    onSecondaryClick={popupConfig.onSecondaryClick ?? hidePopup}
                    onPrimaryClick={popupConfig.onPrimaryClick}
                />
            )}
            <CartStressCommsWrapper />
            <CartWidgetRenderer
                canShowTimer={canShowTimer}
                setCroutonVisibility={setCroutonVisibility}
                planAddedRef={planAddedRef}
                goToMenu={goToMenu}
                isCroutonVisible={isCroutonVisible}
                isValueMeal={isValueMeal}
                hideSavingsSectionTitle
            />
            {/* <ScreenReaderOnly as="button" text={ACCESSIBLITY_TEXTS.SKIP_TO_PAYMENT} onClick={focusMakePaymentButton} /> */}
            {canShowTimer && (
                <CartTimerWrapper
                    source={Source.CART}
                    onComplete={onTimerEnd}
                    onTimerLoad={onTimerLoad}
                    setCroutonVisibility={setCroutonVisibility}
                />
            )}
            {showCartToast && <GenericCartToast toastData={cartToastData} />}

            <CancellationPolicyWidget
                cancellationDisclaimerData={cartData.cancellation_policy_widget}
                onViewEnter={handleViewEnter}
            />

            <CartFooter
                addressId={cartData.address_id}
                addresses={cartData.addresses}
                cartTotal={cartData.cart_total}
                crouton={cartData.crouton}
                canShowCrouton={canShowFooterCrouton}
                statusCode={cartResponse.statusCode}
                statusMessage={cartResponse.statusMessage}
                titleMessage={cartResponse.titleMessage}
                onMakePayment={onMakePayment}
                ctaText={cartResponse.ctaText}
                ctaAction={cartResponse.ctaAction}
                viewDetailedBill={viewDetailedBill}
                cartItems={getMenuItems(cartResponse)}
                unServiceableItemsCount={getUnServiceableItemsCount(cartResponse)}
                canPlaceOrderFromCart={canPlaceOrderFromCart}
                makePaymentButtonRef={makePaymentButtonRef}
                qFoodSLA={qFoodSLA}
                restaurantId={cartData.restaurant_details?.id}
                cartId={cartData.cartId}
                isTurboPayTooltipHidden={isCroutonVisible}
                setCroutonVisibility={setCroutonVisibility}
                isTurboPaymentEnabled={turboPaymentEnabled}
                setIsTurboPayWidgetHidden={setIsTurboPayWidgetHidden}
                updateCartInProgress={updateCartInProgress}
                isBulkOrder={isBulkOrderFn}
                // This is not needed for toing cart renderer. But as prop is required for cart footer, we are passing a empty function.
                setForceExtraPaddingOnCart={() => undefined}
                showFooterOverHalfCard={showFooterOverHalfCard}
                closeHalfCard={closeHalfCard}
                cartFooterDetails={cartData.cartFooterDetails}
            />

            {isHalfCardOpen && (
                <ToingPriceComparisonHalfCard
                    comparisonState={pcHalfCardState}
                    priceComparisonData={priceComparisonData}
                    onUploadBill={submitImage}
                    onClose={closeHalfCard}
                    onCloseSilent={closeHalfCardSilent}
                    presignedData={presignedData}
                    updatePcHalfCardState={updatePcHalfCardState}
                    totalSavings={totalSavings}
                />
            )}

            <AddressListManager reviewedCart={cartResponse} displayAddressList={displayAddressList} />
            {updateCartInProgress && <UpdateProgressLoader />}
            {hasToingFooterBanner && !!cartData.cartFooterDetails?.lootDealPreOrderRtbBanner && (
                <ToingFooterBanner
                    lootDealPreOrderRtbBanner={cartData.cartFooterDetails?.lootDealPreOrderRtbBanner ?? ""}
                />
            )}
            <GenericCroutonWrapper />
        </div>
    );
}

export default ToingCartBody;
