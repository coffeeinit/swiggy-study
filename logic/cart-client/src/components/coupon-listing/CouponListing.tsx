/* eslint-disable max-lines */
// deps
import React, { memo, ReactElement, useCallback, useContext, useEffect, useMemo, useState } from "react";

// internal-deps
import {
    RouteProps,
    useEffectOnce,
    GenericError,
    GenericCrouton,
    format,
    AsyncComponent,
} from "@swiggy-private/core-ui";
import {
    GroupOrderCartContext,
    CheckoutRoute,
    CouponPageType,
    isJioHotstarFlow,
    isCartV3Flow,
    recordCustomTrackingNREvent,
    GlobalHeaderState,
    SwgyHeaderKeysList,
} from "@swiggy-private/checkout-core";
import {
    CouponTncHalfcard,
    EmptyCouponPage,
    getAppliedPaymentCouponCode,
    getAppliedRestaurantCouponCode,
} from "@swiggy-private/cart-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { ApplyCouponInputBox, CouponListingShimmer, ApplyingCouponBottomSheet } from "@swiggy-private/core-ui";

// components
import { CouponUIWrapper } from "./coupon-ui-wrapper";
import { MxNRenderer } from "./MxNRenderer";
import { useEnterCouponCode } from "./enter-coupon-code";
import { TabbedCouponListingLayout } from "./tabbed-coupon-listing/TabbedCouponListingLayout";
//dls
import { Svg22 as Offer } from "@swiggy-private/dls-web-food-icons/dist/web/offersFilled";

// styles
import styles from "./coupon-ui-wrapper/CouponUIWrapper.scss";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";

// helpers
import { isPaymentOfferCouponGroup } from "@cart-client/helpers/CouponListing";
import { isPORV2Flow } from "@cart-client/helpers/Cart";
import { getCouponImpressionTab, getCouponListingPositions, getVisibleCouponGroups } from "./helpers";
// components
import { MROApplyCouponPopup } from "@swiggy-private/cart-ui";

// constants
import {
    COUPON_CROUTON_TEXT,
    CROUTON_IMG,
    EMPTY_COUPON_PAGE_SUBTITLE,
    EMPTY_COUPON_PAGE_TITLE,
} from "@cart-client/constants/Coupon";

// hooks
import { useGiftingCouponLogic } from "@cart-client/hooks/useGiftingCouponLogic";
import { useCartRendererXP } from "@cart-client/hooks/useCartRendererXP";
import { useCouponState } from "./hooks/useCouponState";
import { useCouponAnalytics } from "./hooks/useCouponAnalytics";
import { useCouponHandlers } from "./hooks/useCouponHandlers";
import { useGiftingCouponAnalytics } from "./hooks/useGiftingCouponAnalytics";

// context
import { CouponRendererContext } from "@cart-client/contexts/CouponRendererContext";
import { CartContext } from "@cart-client/contexts/CartContext";

// interfaces
import { GiftingReviewedCart } from "@cart-client/interfaces/GiftingCart";

type CouponListingProps = RouteProps<CheckoutRoute>;

/**
 * Single coupon listing. For the new POR flow (XP) `useCouponState` also returns the restaurant + payment tabs and this
 * renders them instead of the input box layout; every hook is shared, only the layout differs.
 */
export const CouponListing = memo(function CouponListing(_props: CouponListingProps): ReactElement | null {
    const { state: groupCartState } = useContext(GroupOrderCartContext);
    // read base theme from parent ThemeProvider
    const theme = useTheme();

    // the new POR flow (XP) renders the tabbed restaurant + payment listing; everyone else keeps the single listing
    const { cartState } = useContext(CartContext);
    const { porFlowXP } = useCartRendererXP(cartState.reviewedCart);
    const isTabbedListing = isPORV2Flow(porFlowXP);

    const {
        cartResponse,
        cartTotal,
        restaurantId,
        cartId,
        couponCode,
        setCouponCode,
        showCrouton,
        setShowCrouton,
        isPaymentCouponListingPage,
        paymentOffersRef,
        fetchCoupons,
        isFetching,
        isApplyingCoupon,
        isRemovingCoupon,
        errorMessage,
        coupons,
        nextBestCoupon,
        reloadCouponListing,
        tncCoupon,
        paymentOfferCoupons,
        showBottomSheet,
        isCouponListingEmpty,
        appliedGiftingCoupons,
        isGiftingCouponListing,
        cards,
        childCartCount,
        applyCouponClashPopup,
        hasApplyCouponInitiated,
        rxIds,
        activeCouponTab,
        onCouponTabChange,
        offerTab,
        paymentMethodTabs,
        selectedPaymentMethodTabIds,
        onPaymentMethodTabClick,
        visibleCards,
    } = useCouponState(isTabbedListing);

    const croutonTitle =
        typeof paymentOfferCoupons === "object" && "title" in paymentOfferCoupons
            ? format(COUPON_CROUTON_TEXT, String(paymentOfferCoupons?.title || ""))
            : "";
    const couponGroupType =
        typeof paymentOfferCoupons === "object" && "type" in paymentOfferCoupons
            ? paymentOfferCoupons?.type
            : undefined;
    const analytics = useCouponAnalytics(groupCartState, cartId, offerTab);
    const giftingAnalytics = useGiftingCouponAnalytics({
        restaurantId: cartResponse?.data?.restaurant_details?.id,
        originalCartId: (cartResponse as GiftingReviewedCart)?.data?.originalCartId,
        cartId: (cartResponse as GiftingReviewedCart)?.data?.cartId,
    });

    const handlers = useCouponHandlers({
        croutonTitle,
        couponListingType: isPaymentCouponListingPage.current
            ? CouponPageType.PAYMENT_COUPON_LISTING
            : CouponPageType.RESTAURANT_COUPON_LISTING,
        isPaymentCouponListingPage,
        cartResponse,
        paymentOffersRef,
        setShowCrouton,
        analytics,
        rxIds,
        couponSubTab: offerTab,
    });

    const [isLinkingUiMounted, setIsLinkingUiMounted] = useState(false);
    useEffect(() => {
        if (!isLinkingUiMounted && !isEmpty(handlers.linkingRequest)) {
            setIsLinkingUiMounted(true);
        }
    }, [isLinkingUiMounted, handlers.linkingRequest]);

    const [isCouponInputFocused, setIsCouponInputFocused] = useState(false);
    const onCouponInputFocus = useCallback(() => setIsCouponInputFocused(true), []);
    const onCouponInputBlur = useCallback(() => {
        setIsCouponInputFocused(false);
        // JioHotstar flow to bring back the crouton when the user blurs the coupon input
        if (isJioHotstarFlow() && !isEmpty(paymentOfferCoupons)) {
            setShowCrouton(true);
        }
    }, [paymentOfferCoupons, setShowCrouton]);

    // Use gifting-specific logic hook
    const {
        updatedAppliedCouponCodes,
        isFooterDisabled,
        couponApplied,
        couponSelections,
        isCouponAvailable,
        updateGiftingCouponHandler,
        onCouponCheckboxClick,
        navigateToGiftingCart,
    } = useGiftingCouponLogic(coupons, giftingAnalytics, appliedGiftingCoupons);

    const isCartV3 = isCartV3Flow();

    const applyCouponHandler = useMemo(
        () => (isGiftingCouponListing ? updateGiftingCouponHandler : handlers.applyCouponHandler),
        [isGiftingCouponListing, updateGiftingCouponHandler, handlers],
    );

    useEffectOnce(() => {
        const sid = GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid);

        // will remove after a month once debugging is over
        recordCustomTrackingNREvent({
            action: "CouponListing",
            timestamp: Date.now(),
            sid,
        });
    });

    const enterCouponCode = useEnterCouponCode({
        couponCode,
        setCouponCode,
        applyCouponHandler: handlers.applyCouponHandler,
        isLinkingInProgress: Boolean(handlers.linkingRequest),
    });

    const onOffersListingImpression = useCallback(() => {
        analytics.handleImpressionOffers(groupCartState?.data?.group_cart_id || "");
    }, [analytics, groupCartState?.data?.group_cart_id]);

    // gating this with !isTabbedListing and !isGiftingCouponListing to avoid double-firing the event
    useEffectOnce(() => {
        if (!isTabbedListing && !isGiftingCouponListing) {
            analytics.handleImpressionOffers(groupCartState?.data?.group_cart_id || "");
        }
    });

    useEffectOnce(() => {
        // The tabbed listing fetches per tab from `useCouponListingTabs` once the active tab's cart is ready.
        if (isTabbedListing) {
            return;
        }

        const appliedCouponCode = isPaymentCouponListingPage.current
            ? getAppliedPaymentCouponCode(cartResponse?.data)
            : getAppliedRestaurantCouponCode(cartResponse?.data);

        fetchCoupons({
            restaurantId,
            cartValue: cartTotal,
            couponCode: appliedCouponCode,
            appliedCouponCodes: appliedGiftingCoupons,
            subpage: isPaymentCouponListingPage.current
                ? CouponPageType.PAYMENT_COUPON_LISTING
                : CouponPageType.RESTAURANT_COUPON_LISTING,
            childCartCount,
        });
    });

    // rank and tab written on each coupon impression
    const listingCouponGroups = useMemo(
        () => getVisibleCouponGroups(isTabbedListing ? visibleCards : cards),
        [isTabbedListing, visibleCards, cards],
    );
    const couponListingPositions = useMemo(() => getCouponListingPositions(listingCouponGroups), [listingCouponGroups]);
    const couponImpressionTab = getCouponImpressionTab({
        isGiftingCouponListing,
        isTabbedCouponListing: isTabbedListing,
        isPaymentTab: activeCouponTab === CouponPageType.PAYMENT_COUPON_LISTING,
        selectedPaymentMethodTabIds,
        isPaymentCouponListingPage: isPaymentCouponListingPage.current,
    });

    const couponRendererContextValue = useMemo(
        () => ({
            paymentOffersRef,
            updateGiftingCouponHandler,
            couponSelections,
            onCouponCheckboxClick,
            appliedCouponCodes: updatedAppliedCouponCodes,
            isFooterDisabled,
            isCouponAvailable,
            couponApplied,
            coupons,
            couponListingPositions,
            couponImpressionTab,
            isPaymentCouponListingPage,
            handlers,
            isGiftingCouponListing,
            isCartV3,
            giftingAnalytics,
        }),
        [
            paymentOffersRef,
            updateGiftingCouponHandler,
            couponSelections,
            onCouponCheckboxClick,
            updatedAppliedCouponCodes,
            isFooterDisabled,
            isCouponAvailable,
            couponApplied,
            coupons,
            couponListingPositions,
            couponImpressionTab,
            isPaymentCouponListingPage,
            handlers,
            isGiftingCouponListing,
            isCartV3,
            giftingAnalytics,
        ],
    );

    // Same overlays on both layouts. The enter-code half card hands rejections over to the bottom sheet.
    const couponOverlays = (
        <>
            {(showBottomSheet || !isEmpty(handlers.linkingUnavailableMessage)) && !enterCouponCode.isOpen && (
                <ApplyingCouponBottomSheet
                    loading={isApplyingCoupon || !!isRemovingCoupon}
                    isRemovingCoupon={isRemovingCoupon}
                    closeBottomSheet={handlers.closeBottomSheet}
                    reloadCouponListing={reloadCouponListing}
                    errorMessage={errorMessage || handlers.linkingUnavailableMessage}
                    nextBestCoupon={nextBestCoupon}
                    onApplyCouponClick={applyCouponHandler}
                    showTncCouponHalfcard={handlers.showTncCouponHalfcard}
                    clickMoreDetailsEvent={analytics.handleClickMoreDetails}
                    isPaymentListingCouponCard={isPaymentCouponListingPage.current}
                    isCartV3={isCartV3}
                    onErrorHalfCardImpression={analytics.handleImpressionHalfCardInvalidCoupon}
                />
            )}

            {!isEmpty(applyCouponClashPopup) && applyCouponClashPopup?.enabled && hasApplyCouponInitiated && (
                <MROApplyCouponPopup {...applyCouponClashPopup} />
            )}
        </>
    );

    const tncHalfcard = !isEmpty(tncCoupon) && (
        <CouponTncHalfcard couponData={tncCoupon} handleClose={handlers.closeTncCouponHalfcard} />
    );

    if (isTabbedListing) {
        return (
            <TabbedCouponListingLayout
                activeCouponTab={activeCouponTab}
                onCouponTabChange={onCouponTabChange}
                isFetching={isFetching}
                isCouponListingEmpty={Boolean(isCouponListingEmpty)}
                visibleCards={visibleCards}
                paymentMethodTabs={paymentMethodTabs}
                selectedPaymentMethodTabIds={selectedPaymentMethodTabIds}
                onPaymentMethodTabClick={onPaymentMethodTabClick}
                onImpressionErrorPage={analytics.handleImpressionErrorPage}
                couponRendererContextValue={couponRendererContextValue}
                cartTotal={cartTotal}
                isPaymentCouponListingPage={isPaymentCouponListingPage.current}
                isCartV3={isCartV3}
                enterCouponCode={enterCouponCode}
                isLinkingUiMounted={isLinkingUiMounted}
                linkingProps={{ request: handlers.linkingRequest, onLinkingComplete: handlers.onLinkingComplete }}
                onOffersListingImpression={onOffersListingImpression}
            >
                {couponOverlays}
                {tncHalfcard}
            </TabbedCouponListingLayout>
        );
    }

    if (isCouponListingEmpty) {
        if (isGiftingCouponListing) {
            return (
                <CouponUIWrapper isLoading={isFetching} isGiftingCartEmpty>
                    <EmptyCouponPage onCTAClick={navigateToGiftingCart} />
                </CouponUIWrapper>
            );
        }

        return (
            <CouponUIWrapper
                cartTotal={cartTotal.toString()}
                isLoading={isFetching}
                isPaymentCouponListingPage={isPaymentCouponListingPage.current}
                isGiftingCartEmpty
                isCartV3={isCartV3}
            >
                <GenericError
                    pageImpressionEvent={analytics.handleImpressionErrorPage}
                    title={EMPTY_COUPON_PAGE_TITLE}
                    message={EMPTY_COUPON_PAGE_SUBTITLE}
                    primaryAction={null}
                    action={null}
                    contentClassName={styles.couponPageErrorWithHeader}
                />
            </CouponUIWrapper>
        );
    }

    return (
        <CouponUIWrapper
            cartTotal={cartTotal.toString()}
            isLoading={isFetching}
            isPaymentCouponListingPage={isPaymentCouponListingPage.current}
            isCartV3={isCartV3}
        >
            <ApplyCouponInputBox
                ref={isPaymentOfferCouponGroup(couponGroupType) ? paymentOffersRef : null}
                isLoading={isFetching}
                onApplyClick={applyCouponHandler}
                couponCode={couponCode}
                setCouponCode={setCouponCode}
                handleSearchBarImpression={giftingAnalytics.handleSearchBarImpression}
                isGiftingCouponListing={isGiftingCouponListing}
                onFocus={onCouponInputFocus}
                onBlur={onCouponInputBlur}
                isCartV3={isCartV3}
            />

            {isFetching ? (
                <CouponListingShimmer />
            ) : (
                <CouponRendererContext.Provider value={couponRendererContextValue}>
                    <AsyncComponent
                        placeholder={CouponListingShimmer}
                        resolve={MxNRenderer}
                        cards={cards}
                        theme={theme}
                    />
                </CouponRendererContext.Provider>
            )}

            {couponOverlays}

            {showCrouton && (!isJioHotstarFlow() || !isCouponInputFocused) && (
                <GenericCrouton
                    title={croutonTitle}
                    leftIcon={{ icon: Offer, fillColor: "primary", strokeColor: "text_inverse_Highest_Emphasis" }}
                    postTextIcon={CROUTON_IMG}
                    onClick={handlers.onCroutonOfferClick}
                    buttonClassName={styles.croutonButton}
                    setCroutonVisibility={setShowCrouton}
                    wrapperClassName={styles.croutonWrapper}
                    impressionEvent={() => analytics.handleImpressionOfferCrouton(croutonTitle, cartResponse)}
                />
            )}
            {tncHalfcard}
        </CouponUIWrapper>
    );
});
