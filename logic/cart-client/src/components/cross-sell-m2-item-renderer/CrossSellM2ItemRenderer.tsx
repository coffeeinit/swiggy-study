// deps
import React, { useMemo, useContext, useCallback, memo, useRef } from "react";

// internal deps
import { CartItemWithUUID, CrossSellTabType } from "@swiggy-private/cart-types";
import { CrossSellM2Carousel, CrossSellM2ItemsAdded, MAGIC_ITEMS_TYPE } from "@swiggy-private/cart-ui";
import { ErrorBoundary } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { useCrossSellM2ItemRenderer } from "@cart-client/hooks/useCrossSellM2ItemRenderer";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { getBridgeSdk } from "@swiggy-private/checkout-core";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";

// helpers
import { createCartItemListWithUUID } from "@cart-client/helpers/CartItemRenderer";
import { getCrossSellPocketHeroNudge, getMenuItems, getRestaurantId, getSessionId } from "@cart-client/helpers/Cart";
import {
    filterLocalAndServerCartFromPayload,
    getMROChildCartByRestaurantId,
    isMROFlow,
} from "@cart-client/helpers/MROFoodCart";

// interfaces
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import {
    CarouselItemDetailsParams,
    ClickAddItemCarouselParams,
    ClickItemDetailsCarouselParams,
    PriceInfo,
    WidgetInfo,
} from "@cart-client/analytics/events";
import { getCrossSellSuggestions } from "@cart-client/helpers/CrossSellM2";
import { useCartItemActions } from "@cart-client/hooks/useCartItemActions";
import { useCartRendererAnalytics } from "@cart-client/hooks/useCartRenderedAnalytics";
import { VibrateAmplitudeTypes } from "@swiggy-private/native-bridge";
import { useCartRendererXP } from "@cart-client/hooks/useCartRendererXP";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";

interface CrossSellM2ItemRendererProps {
    onImpressionCrossSellM2Item: (params: {
        item: string;
        cart: string;
        basePrice?: number;
        slashedPrice?: number;
        position?: string;
    }) => void;
    onImpressionAddItemCarousel: (
        items: string[],
        cartId: string,
        selectedTab?: CrossSellTabType | null,
        widgetInfo?: WidgetInfo,
    ) => void;
    onClickAddItemCarousel: (params: ClickAddItemCarouselParams) => void;
    onClickItemDetailsCarousel: (params: ClickItemDetailsCarouselParams) => void;
    onImpressionCarouselItemDetailsPopup?: (params: CarouselItemDetailsParams) => void;
    onImpressionCartItemDetails?: (itemId: string) => void;
    onImpressionMagicItemsUnlockPopup?: VoidFunction;
    onClickDismissMagicItemsUnlockPopup?: VoidFunction;
    onClickExploreMenuMagicItems?: VoidFunction;
    goToMenu?: (restaurantId?: string | number) => void;
    restaurantId?: string;
    suppressFtueLottie?: boolean;
    isCartV3?: boolean;
}

const CrossSellM2ItemRenderer = ({
    onImpressionCrossSellM2Item,
    onImpressionAddItemCarousel,
    onClickAddItemCarousel,
    onClickItemDetailsCarousel,
    onImpressionCarouselItemDetailsPopup,
    onImpressionCartItemDetails,
    onImpressionMagicItemsUnlockPopup,
    onClickDismissMagicItemsUnlockPopup,
    onClickExploreMenuMagicItems,
    goToMenu,
    restaurantId,
    suppressFtueLottie = false,
    isCartV3 = false,
}: CrossSellM2ItemRendererProps) => {
    const currentCartIdRef = useRef("");
    const { reloadCart, updateCartInProgress } = useContext(UpdateCartContext);
    const { data } = useContext(CartFlowContext);
    const isMROCart = isMROFlow(data?.cartSource);

    const {
        cartState: { localCart: localCartState, reviewedCart: reviewCartState },
    } = useContext(CartContext);

    const { localCart, reviewedCart } = useMemo(() => {
        return filterLocalAndServerCartFromPayload({ isMROCart, localCartState, reviewCartState, restaurantId });
    }, [isMROCart, localCartState, reviewCartState, restaurantId]);

    const { onClickChangeTabCarousel } = useCartRendererAnalytics(reviewedCart);

    const crossSellM2SuggestionsState = useMemo(() => getCrossSellSuggestions(reviewedCart), [reviewedCart]);

    const cartItemsList = useMemo(
        () => createCartItemListWithUUID(getMenuItems(reviewedCart as ReviewedCart)),
        [reviewedCart],
    );

    const restaurantDetails = useMemo(() => {
        if (isMROCart && !isEmpty(restaurantId)) {
            const childCart = getMROChildCartByRestaurantId(reviewCartState as MROReviewedCart, restaurantId);
            return childCart?.restaurant_details;
        }
        return reviewedCart?.data?.restaurant_details;
    }, [isMROCart, restaurantId, reviewCartState, reviewedCart]);

    const { addItem: addItemAction, onItemCustomisation: onItemCustomisationAction } = useCartItemActions({
        cartItemsList,
        restaurantDetails,
        source: "cross-sell-m2-item-renderer",
        dishStyle: reviewedCart?.data?.menu_items_widget_presentation_data?.dish_style,
        restaurantId,
    });

    const { isSnaccStorefrontV2 } = useCartRendererXP(reviewedCart);

    const crossSellNudge = useMemo(() => getCrossSellPocketHeroNudge(reviewedCart), [reviewedCart]);
    const rxId = useMemo(() => restaurantId || getRestaurantId(reviewedCart), [reviewedCart, restaurantId]);
    const sid = useMemo(() => getSessionId(), []);
    const presentationInfo = crossSellM2SuggestionsState?.crossSellHeader?.presentationInfo;
    const isMagicItems = useMemo(
        () => presentationInfo?.widget_properties_info?.type === MAGIC_ITEMS_TYPE,
        [presentationInfo?.widget_properties_info?.type],
    );
    const {
        isPartyDeals,
        onError,
        onPHNudgeImpression,
        onImpressionMagicItemsFtue,
        onImpressionMagicItemsTimer,
        onImpressionMagicItemsEmpty,
        handleExploreMenuClick,
    } = useCrossSellM2ItemRenderer({
        presentationInfo,
        localCart,
        isMROCart,
        restaurantId,
        goToMenu,
    });

    const impressionAddItemCarousel = useCallback(
        (items: string[], selectedTab?: CrossSellTabType | null, widgetInfo?: WidgetInfo) => {
            if (localCart?.cart_id && String(localCart?.cart_id) !== currentCartIdRef.current && !isEmpty(items)) {
                onImpressionAddItemCarousel(items, String(localCart?.cart_id), selectedTab, widgetInfo);
                // Updating the ref here so that we always have the current cart id when cross sell carousel is shown
                currentCartIdRef.current = String(localCart?.cart_id);
            }
        },
        [onImpressionAddItemCarousel, localCart?.cart_id],
    );

    const impressionCrossSellM2Item = useCallback(
        (item: string, basePrice?: number, slashedPrice?: number, position?: string) => {
            onImpressionCrossSellM2Item({ item, cart: currentCartIdRef.current, basePrice, slashedPrice, position });
        },
        [onImpressionCrossSellM2Item],
    );

    const clickItemDetailsCarousel = useCallback(
        (itemId: string, position: string, selectedTab?: CrossSellTabType | null, priceInfo?: PriceInfo) => {
            onClickItemDetailsCarousel({
                itemId,
                cartId: String(localCart?.cart_id),
                position,
                selectedTab,
                priceInfo,
            });
        },
        [onClickItemDetailsCarousel, localCart?.cart_id],
    );

    const impressionCarouselItemDetailsPopup = useCallback(
        (itemId: string, position: string, selectedTab?: CrossSellTabType | null) => {
            onImpressionCarouselItemDetailsPopup?.({
                itemId,
                cartId: String(localCart?.cart_id),
                position,
                selectedTab,
            });
            onImpressionCartItemDetails?.(itemId);
        },
        [onImpressionCarouselItemDetailsPopup, onImpressionCartItemDetails, localCart?.cart_id],
    );

    const onItemCustomisation = useCallback(
        async (item: CartItemWithUUID, selectedTab?: CrossSellTabType | null, position?: string): Promise<void> => {
            onItemCustomisationAction(item, true);
            onClickAddItemCarousel({
                itemId: String(item.menu_item_id),
                cartId: String(localCart?.cart_id),
                isCustomizable: true,
                selectedTab,
                position,
                priceInfo: {
                    basePrice: item.final_price,
                    slashedPrice: item.base_price,
                },
            });
        },
        [onItemCustomisationAction, onClickAddItemCarousel, localCart?.cart_id],
    );

    const addItem = useCallback(
        async (item: CartItemWithUUID, selectedTab?: CrossSellTabType | null, position?: string): Promise<void> => {
            onClickAddItemCarousel({
                itemId: String(item.menu_item_id),
                cartId: String(localCart?.cart_id),
                isCustomizable: false,
                selectedTab,
                position,
                priceInfo: {
                    basePrice: item.subtotal,
                    slashedPrice: item.final_price,
                },
            });
            addItemAction(item);
        },
        [onClickAddItemCarousel, localCart?.cart_id, addItemAction],
    );

    const clickChangeTabCarousel = useCallback(
        (selectedTab: CrossSellTabType | null) => {
            // haptic feedback on tab change
            getBridgeSdk()
                .vibrate({ duration: 30, amplitude: VibrateAmplitudeTypes.LIGHT })
                .catch(() => void 0);

            onClickChangeTabCarousel(String(localCart?.cart_id), selectedTab);
        },
        [onClickChangeTabCarousel, localCart?.cart_id],
    );

    if (isEmpty(crossSellM2SuggestionsState.suggestions) && !crossSellM2SuggestionsState.allCrossSellSuggestionsAdded) {
        // Updating the ref here so that we always have the current cart id even when cross sell carousel isn't shown
        currentCartIdRef.current = String(localCart?.cart_id);
        return null;
    }

    // Magic Items keeps the carousel mounted when all suggestions are added (it shows its own message + timer view).
    // Party Deals now does the same via the carousel header; the plain fallback only covers the case where
    // the carousel would render nothing (Party Deals with everything added and no suggestions left).
    if (
        crossSellM2SuggestionsState.allCrossSellSuggestionsAdded &&
        !isMagicItems &&
        (!isPartyDeals || isEmpty(crossSellM2SuggestionsState.suggestions))
    ) {
        // Updating the ref here so that we always have the current cart id even when cross sell carousel isn't shown
        currentCartIdRef.current = String(localCart?.cart_id);
        return (
            <ErrorBoundary errorContent={null} errorFallback={onError}>
                <CrossSellM2ItemsAdded />
            </ErrorBoundary>
        );
    }

    return (
        <ErrorBoundary errorContent={null} errorFallback={onError}>
            <CrossSellM2Carousel
                crossSellM2ItemsList={crossSellM2SuggestionsState.suggestions}
                crossSellHeader={crossSellM2SuggestionsState?.crossSellHeader}
                rxId={rxId}
                sid={sid}
                onItemCustomisation={onItemCustomisation}
                addItem={addItem}
                onImpressionAddItemCarousel={impressionAddItemCarousel}
                onClickChangeTabCarousel={clickChangeTabCarousel}
                onClickItemDetailsCarousel={clickItemDetailsCarousel}
                onImpressionCrossSellM2Item={impressionCrossSellM2Item}
                onImpressionCarouselItemDetailsPopup={impressionCarouselItemDetailsPopup}
                PHNudge={crossSellNudge}
                onPHNudgeImpression={onPHNudgeImpression}
                defaultTabSelected={crossSellM2SuggestionsState.defaultTabSelected}
                allCrossSellSuggestionsAddedText={crossSellM2SuggestionsState.allCrossSellSuggestionsAddedText}
                allCrossSellSuggestionsAdded={crossSellM2SuggestionsState.allCrossSellSuggestionsAdded}
                onImpressionMagicItemsFtue={onImpressionMagicItemsFtue}
                onImpressionMagicItemsTimer={onImpressionMagicItemsTimer}
                onImpressionMagicItemsEmpty={onImpressionMagicItemsEmpty}
                onImpressionMagicItemsUnlockPopup={onImpressionMagicItemsUnlockPopup}
                onClickDismissMagicItemsUnlockPopup={onClickDismissMagicItemsUnlockPopup}
                onClickExploreMenuMagicItems={onClickExploreMenuMagicItems}
                onExploreMenuClick={handleExploreMenuClick}
                onTimerExpired={reloadCart}
                updateCartInProgress={updateCartInProgress}
                isSnaccStorefrontV2={isSnaccStorefrontV2}
                suppressFtueLottie={suppressFtueLottie}
                isCartV3={isCartV3}
                isPartyDeals={isPartyDeals}
            />
        </ErrorBoundary>
    );
};

export default memo(CrossSellM2ItemRenderer);
