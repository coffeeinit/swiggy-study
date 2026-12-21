import React, { memo, useContext, useMemo } from "react";
// context
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
// analytics
import { clickExpressBuyBlckNudge, impressionExpressBuyBlckNudge } from "@cart-client/analytics/events";
// types
import { MRO_CART_TESTIDS } from "@swiggy-private/cart-test-ids";
// helpers
import {
    getMROChildCartByRestaurantId,
    logMROEventsIntoNR,
    getMroMenuCalloutInfo,
} from "@cart-client/helpers/MROFoodCart";
import { getMenuCalloutInfo } from "@cart-client/helpers/Cart";
import { getPLCartItemDetails } from "@cart-client/helpers/PLCartItemDetails";
import {
    buildMroRxCardHeaderProps,
    MroRxCardHeaderDeliverySpeed,
    MroRxCardHeaderProps,
} from "@cart-client/helpers/buildMroRxCardHeaderProps";
import { GlobalHeaderState, isDWebPlatform, isEmpty, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";
import { hasSelectedAddress } from "@cart-client/helpers/CartFooter";
// interfaces
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
// constants
import { MRO_DEFAULT_EMPTY_ARRAY_PLACEHOLDER } from "@cart-client/constants/MROConstants";
import {
    CART_STATUS_CODES,
    CartItemRendererProps,
    MROChildCart,
    ReviewedCart,
} from "@swiggy-private/cart-types";
// components
import { CartGroupContainer, format } from "@swiggy-private/core-ui";
import { getSlaText, MenuItemsCallout, MRORxCardHeader } from "@swiggy-private/cart-ui";
import { CartItemRenderer } from "@cart-client/components/cart-item-renderer";
import { PLCartItemRenderer } from "@cart-client/components/pl-cart-item-renderer";
import { ExtraItemList } from "@cart-client/components/extra-item-list";
import { CartItemActions } from "@cart-client/components/cart-items-actions";
import { OneMemberShipNudgeWrapper } from "@cart-client/components/one-membership-nudge-wrapper";
// styles
import { CartGroupContainerWrapper } from "../styles";
//hooks
import { useCartDeliverySpeed } from "@cart-client/hooks/useCartDeliverySpeed";
import { useHeaderSlaLottie } from "@cart-client/hooks/useHeaderSlaLottie";
import { LottieAnimation } from "@swiggy-private/core-ui";
import { MenuItemWidgetProps } from "./types";

export const MenuItemWidget = ({
    restaurantId,
    menuItemsCalloutAnalytics,
    isBulkOrderFn,
    isValueMeal,
    itemImageOnCartXpFlagExcludingBulkOrder,
    isIrctcCartSession,
    disableRedirectionToMenu,
    isCroutonVisible,
    goToMenu,
    isPopCart,
    isMROCart = false,
    isCartV3 = false,
}: MenuItemWidgetProps) => {
    const { cartState } = useContext(CartContext);
    const { reviewedCart: cartResponse, localCart } = cartState;
    const { setShowM2ChalfcardOnClick } = useContext(UpdateCartContext);

    const childCart = useMemo(() => {
        return !isEmpty(restaurantId)
            ? getMROChildCartByRestaurantId(cartResponse as MROReviewedCart, restaurantId)
            : undefined;
    }, [cartResponse, restaurantId]);

    const cart = useMemo(() => {
        return isMROCart && !isEmpty(childCart) ? childCart : cartResponse?.data;
    }, [childCart, cartResponse, isMROCart]);

    const {
        onDeliverySpeedItemClick,
        hideDeliverySpeedCrouton,
        selectedSlaOption,
        deliverySpeedCroutonText,
        deliverySpeedCroutonSubText,
        deliverySpeedCroutonIcon,
        deliverySpeedWidgetInfoV2,
        onCroutonClick,
        onCroutonLoad,
        onOptInWidgetClick,
        selectedAddress,
    } = useCartDeliverySpeed({
        cartResponse: isMROCart ? (cart as MROChildCart) : (cartResponse as ReviewedCart),
    });

    const itemListHeader = useMemo(() => {
        return cart?.coupon_details?.coupon_selective_discounting_card ?? cart?.offerPresentationInfo?.cartMessageCard;
    }, [cart?.coupon_details?.coupon_selective_discounting_card, cart?.offerPresentationInfo?.cartMessageCard]);

    const orderComment = useMemo(() => {
        const orderComment = isMROCart ? (cart as MROChildCart)?.orderComment : localCart?.orderComment;
        return orderComment ?? "";
    }, [cart, isMROCart, localCart?.orderComment]);

    const childCartProps = useMemo(() => {
        return {
            cartItems: cart?.cart_menu_items ?? [],
            groupTagDetails: cart?.group_tag_details,
            restaurantDetails: cart?.restaurant_details,
            couponDetails: cart?.coupon_details,
            cartMenuItemsHeaderList: cart?.cart_menu_items_header_list,
        };
    }, [cart]);

    // MRO carts carry one PL details section per restaurant, so scope extraction to the
    // active restaurant; BAU passes undefined and uses the unfiltered sections.
    const plCartItemDetails = useMemo(
        () => getPLCartItemDetails(cartResponse?.data, isMROCart ? restaurantId : undefined),
        [cartResponse?.data, isMROCart, restaurantId],
    );

    const hasPlCartItemDetails = !isEmpty(plCartItemDetails);

    const menuCallout = useMemo(() => {
        return isMROCart
            ? getMroMenuCalloutInfo(cart as MROChildCart)
            : getMenuCalloutInfo(cartResponse as ReviewedCart);
    }, [isMROCart, cart, cartResponse]);

    const mroHeaderDeliverySpeed = useMemo<MroRxCardHeaderDeliverySpeed | undefined>(() => {
        if (!deliverySpeedWidgetInfoV2) {
            return undefined;
        }
        return {
            deliverySpeedWidgetInfoV2,
            onDeliverySpeedItemClick,
            hideDeliverySpeedCrouton,
            selectedSlaOption,
            deliverySpeedCroutonText,
            deliverySpeedCroutonSubText,
            deliverySpeedCroutonIcon,
            onCroutonClick,
            onCroutonLoad,
            onOptInWidgetClick,
            selectedAddress,
        };
    }, [
        deliverySpeedWidgetInfoV2,
        onDeliverySpeedItemClick,
        hideDeliverySpeedCrouton,
        selectedSlaOption,
        deliverySpeedCroutonText,
        deliverySpeedCroutonSubText,
        deliverySpeedCroutonIcon,
        onCroutonClick,
        onCroutonLoad,
        onOptInWidgetClick,
        selectedAddress,
    ]);

    const plMroRxCardHeaderProps = useMemo((): MroRxCardHeaderProps | undefined => {
        if (!hasPlCartItemDetails || isEmpty(cart)) {
            return undefined;
        }

        const headerProps = buildMroRxCardHeaderProps({
            cart: cart as MROChildCart,
            cartResponse: cartResponse as ReviewedCart | null,
            menuCallout,
            goToMenu,
            deliverySpeed: mroHeaderDeliverySpeed,
            isMROCart,
        });

        if (!headerProps) {
            return;
        }

        return { ...headerProps, isCartV3 };
    }, [hasPlCartItemDetails, cart, cartResponse, menuCallout, goToMenu, mroHeaderDeliverySpeed, isMROCart, isCartV3]);

    const dataTestId = useMemo(() => {
        return isMROCart && !isEmpty(restaurantId) ? format(MRO_CART_TESTIDS.CONTAINER, String(restaurantId)) : "";
    }, [isMROCart, restaurantId]);

    const cartResponseData = useMemo(() => {
        return isMROCart ? ({ data: cart } as MROReviewedCart) : cartResponse;
    }, [isMROCart, cart, cartResponse]);

    const showHeaderSla = isMROCart || cartResponse?.statusCode === CART_STATUS_CODES.SUCCESS;

    const headerSlaLottieId = deliverySpeedWidgetInfoV2?.options?.find(
        (option) => option.option === selectedSlaOption?.type,
    )?.headerSla?.lottie;
    const { shouldShowLottie, shouldPlayLottie, lottieData } = useHeaderSlaLottie(
        isCartV3 ? headerSlaLottieId : undefined,
        getSlaText(selectedSlaOption),
    );
    const headerSlaLottieSlot =
        showHeaderSla &&
        shouldShowLottie &&
        !isEmpty(lottieData) ? (
            <LottieAnimation
                animationData={lottieData}
                visible={true}
                playLottie={shouldPlayLottie}
                autoplay={shouldPlayLottie}
                loop={false}
                backwardSpeed={1}
                forwardSpeed={1}
                playIfVisible={false}
                preserveAspect="xMidYMid meet"
                enableFrameEvent={false}
                isOnFileChangeEnabled
            />
        ) : undefined;
    const plHeaderProps = plMroRxCardHeaderProps
        ? { ...plMroRxCardHeaderProps, headerSlaLottieSlot }
        : undefined;

    if (isMROCart && !isEmpty(cartResponse?.data) && isEmpty(childCart)) {
        logMROEventsIntoNR({
            type: "mro_cart_rendering_error_rxid_mismatch",
            restaurantId: String(restaurantId),
        });
        throw new Error("MRO cart rendering for a specific restaurantId failed");
    }

    if (isEmpty(cart)) {
        return null;
    }

    const hasMroCartError = isMROCart && (cart as MROChildCart)?.statusCode != CART_STATUS_CODES.SUCCESS;
    const isAddressSelected = hasSelectedAddress(cartResponse?.data?.addresses);
    const isDweb = isDWebPlatform(GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "");
    if (hasPlCartItemDetails) {
        return (
            <CartGroupContainerWrapper data-testid={dataTestId}>
                <PLCartItemRenderer
                    details={plCartItemDetails ?? []}
                    mroRxCardHeaderProps={plHeaderProps}
                    restaurantId={restaurantId}
                    restaurantDetails={cart?.restaurant_details}
                    dishStyle={cart?.menu_items_widget_presentation_data?.dish_style}
                    cartResponse={cartResponseData}
                    goToMenu={goToMenu}
                    specialInstruction={orderComment}
                    isCroutonVisible={isCroutonVisible}
                    isBulkOrderFn={isBulkOrderFn}
                    isIrctcCartSession={isIrctcCartSession}
                    disableRedirectionToMenu={disableRedirectionToMenu}
                    isCartV3={isCartV3}
                />
            </CartGroupContainerWrapper>
        );
    }
    return (
        <CartGroupContainerWrapper data-testid={dataTestId}>
            <CartGroupContainer hasErrorBorder={hasMroCartError} allowOverflow isCartV3={isCartV3}>
                {(isMROCart || isCartV3) && deliverySpeedWidgetInfoV2 && (
                    <MRORxCardHeader
                        cart={cart as MROChildCart}
                        deliverySpeedWidgetInfoV2={deliverySpeedWidgetInfoV2}
                        onDeliverySpeedItemClick={onDeliverySpeedItemClick}
                        hideDeliverySpeedCrouton={hideDeliverySpeedCrouton}
                        selectedSlaOption={selectedSlaOption}
                        deliverySpeedCroutonText={deliverySpeedCroutonText}
                        deliverySpeedCroutonSubText={deliverySpeedCroutonSubText}
                        deliverySpeedCroutonIcon={deliverySpeedCroutonIcon}
                        onCroutonClick={onCroutonClick}
                        onCroutonLoad={onCroutonLoad}
                        onOptInWidgetClick={onOptInWidgetClick}
                        selectedAddress={selectedAddress}
                        calloutInfo={menuCallout}
                        hasMroCartError={hasMroCartError}
                        showHeaderSla={showHeaderSla}
                        isAddressSelected={isAddressSelected}
                        goToMenu={goToMenu}
                        setShowM2ChalfcardOnClick={setShowM2ChalfcardOnClick}
                        impressionExpressBuyBlckNudge={impressionExpressBuyBlckNudge}
                        clickExpressBuyBlckNudge={clickExpressBuyBlckNudge}
                        isCartV3={isCartV3}
                        headerSlaLottieSlot={headerSlaLottieSlot}
                    />
                )}
                {!isMROCart && !isDweb && !isCartV3 && <OneMemberShipNudgeWrapper />}
                {!isMROCart && !isCartV3 && (
                    <MenuItemsCallout calloutInfo={menuCallout?.info} analyticsPayload={menuItemsCalloutAnalytics} />
                )}
                <CartItemRenderer
                    cartItems={childCartProps.cartItems}
                    groupTagDetails={childCartProps.groupTagDetails}
                    mealItems={MRO_DEFAULT_EMPTY_ARRAY_PLACEHOLDER as CartItemRendererProps["mealItems"]}
                    restaurantDetails={childCartProps.restaurantDetails}
                    couponDetails={childCartProps.couponDetails}
                    cartMenuItemsHeaderList={childCartProps.cartMenuItemsHeaderList}
                    itemListHeader={itemListHeader}
                    showInputQtyField={isBulkOrderFn}
                    isValueMeal={isValueMeal}
                    itemImagesXP={itemImageOnCartXpFlagExcludingBulkOrder}
                    isIrctcCartSession={isIrctcCartSession}
                    restaurantId={restaurantId}
                    isCartV3={isCartV3}
                />
                {!isMROCart && !isCartV3 && <ExtraItemList cartResponse={cartResponse as ReviewedCart} />}
                <CartItemActions
                    disableRedirectionToMenu={disableRedirectionToMenu}
                    specialInstruction={orderComment}
                    isCroutonVisible={isCroutonVisible}
                    isBulkOrderFn={isBulkOrderFn}
                    cartResponse={cartResponseData}
                    goToMenu={goToMenu}
                    isPopCart={isPopCart}
                    isIrctcCartSession={isIrctcCartSession}
                    restaurantId={restaurantId}
                    isCartV3={isCartV3}
                />
            </CartGroupContainer>
        </CartGroupContainerWrapper>
    );
};

export default memo(MenuItemWidget);
