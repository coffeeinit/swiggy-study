import React, { memo, useCallback, useEffect, useMemo, useRef } from "react";

// components
import {
    CartPMMWidget,
    CartRestaurantSuggestionText,
    CutleryFTUENudge,
    MAGIC_ITEMS_TYPE,
} from "@swiggy-private/cart-ui";

// hooks
import { usePLCakeMessage } from "@cart-client/hooks/usePLCakeMessage";
import { usePLAddItemsPill } from "@cart-client/hooks/usePLAddItemsPill";
import { usePLCookingRequestsPill } from "@cart-client/hooks/usePLCookingRequestsPill";
import { usePLCutleryPill } from "@cart-client/hooks/usePLCutleryPill";

// helpers
import { isJioHotstarFlow } from "@swiggy-private/checkout-core";
import { isEmpty, throttle } from "@swiggy-private/js-utils";
import { isAipFlow } from "@cart-client/helpers/QuickCheckoutCart";
import { PLCartItemNRState, recordPLCartItemEvent } from "@cart-client/helpers/PLCartItemNREvents";

// styles
import { CartItemActionsContainer } from "@cart-client/components/cart-items-actions/CartItemActions.styled";

// types
import {
    PLCartItemDetails,
    PLCartItemFooterAddMessageOnCake,
    PLCartItemFooterCookingRequests,
    PLCartItemFooterAddCutlery,
    PL_CART_ITEM_FOOTER_TYPE,
} from "@swiggy-private/cart-types";
import { GiftingReviewedCart } from "@cart-client/interfaces/GiftingCart";
import { ReviewedCart } from "@cart-client/interfaces/Cart";

import PLCartItemAddItemsNode from "./PLCartItemAddItemsNode";
import PLCartItemCakeNode from "./PLCartItemCakeNode";
import PLCartItemCookingRequestsNode from "./PLCartItemCookingRequestsNode";
import PLCartItemCutleryNode from "./PLCartItemCutleryNode";
import FooterScrollContainer from "./FooterScrollContainer";

export interface PLCartItemFooterProps {
    footer?: unknown[];
    details?: PLCartItemDetails[];
    restaurantId?: string | number;
    cartResponse?: ReviewedCart | GiftingReviewedCart | null;
    goToMenu?: (restaurantId?: string | number) => void;
    specialInstruction?: string;
    isCroutonVisible?: boolean;
    isBulkOrderFn?: boolean;
    isIrctcCartSession?: boolean;
    disableRedirectionToMenu?: boolean;
    isCartV3?: boolean;
}

interface FooterNode {
    type?: string;
    text?: string;
}

const findFooterNode = <T extends FooterNode>(footer: unknown[] | undefined, type: string): T | undefined =>
    ((footer ?? []) as T[]).find((node) => node?.type === type);

const KNOWN_FOOTER_TYPES: ReadonlySet<string> = new Set(Object.values(PL_CART_ITEM_FOOTER_TYPE));

const PLCartItemFooter = ({
    footer,
    details,
    restaurantId,
    cartResponse,
    goToMenu,
    specialInstruction = "",
    isCroutonVisible = false,
    isBulkOrderFn = false,
    isIrctcCartSession = false,
    disableRedirectionToMenu = false,
    isCartV3 = false,
}: PLCartItemFooterProps) => {
    const cookingFooterNode = useMemo(
        () => findFooterNode<PLCartItemFooterCookingRequests>(footer, PL_CART_ITEM_FOOTER_TYPE.COOKING_REQUESTS),
        [footer],
    );
    const cutleryFooterNode = useMemo(
        () => findFooterNode<PLCartItemFooterAddCutlery>(footer, PL_CART_ITEM_FOOTER_TYPE.ADD_CUTLERY),
        [footer],
    );
    const cakeFooterNode = useMemo(
        () =>
            findFooterNode<PLCartItemFooterAddMessageOnCake>(footer, PL_CART_ITEM_FOOTER_TYPE.ADD_MESSAGE_ON_CAKE) ??
            null,
        [footer],
    );

    const unknownFooterTypes = useMemo(
        () =>
            ((footer ?? []) as FooterNode[])
                .map((node) => node?.type)
                .filter((type) => isEmpty(type) || !KNOWN_FOOTER_TYPES.has(type as string))
                .map((type) => String(type)),
        [footer],
    );

    useEffect(() => {
        unknownFooterTypes.forEach((type) => {
            recordPLCartItemEvent(PLCartItemNRState.UNKNOWN_FOOTER_TYPE, { type });
        });
    }, [unknownFooterTypes]);

    const { autoAddPlan, isCartBoltEnabled, handleAddItemsClick } = usePLAddItemsPill({
        cartResponse,
        goToMenu,
        restaurantId,
    });
    const {
        rxInstructionProps,
        cookingPlaceholder,
        hasCookingInstruction,
        handleCookingFocus,
        handleCookingBlur,
        scrollCookingInstructionsOnClick,
    } = usePLCookingRequestsPill({
        cookingFooterNode,
        specialInstruction,
        isCroutonVisible,
        isBulkOrderFn,
        restaurantId,
    });
    const { showCutleryTile, isCutleryOpted, toggleCutlery, nudgeClosed, handleShowNudge, cutleryRef, nudgeRef } =
        usePLCutleryPill({ cutleryFooterNode, restaurantId });
    const cakeMessage = usePLCakeMessage({ details, restaurantId, cakeNode: cakeFooterNode });
    const { showAddCakeMessagePill, PMMBanner, isEditState, isScrolled, setIsScrolled } = cakeMessage;

    const containerRef = useRef<HTMLDivElement>(null);
    const pmmBannerRef = useRef<HTMLButtonElement>(null);

    const isMagicItemsCart = useMemo(() => {
        return (
            cartResponse?.data?.cross_sell_widget_data?.presentation_info?.widget_properties_info?.type ===
            MAGIC_ITEMS_TYPE
        );
    }, [cartResponse?.data?.cross_sell_widget_data?.presentation_info?.widget_properties_info?.type]);

    const handleScroll = useCallback(() => {
        if (containerRef.current) {
            setIsScrolled(containerRef.current.scrollLeft > 40);
        }
    }, [setIsScrolled]);

    const throttledHandleScroll = useMemo(() => throttle(handleScroll, 100), [handleScroll]);

    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            container.addEventListener("scroll", throttledHandleScroll, { passive: true });

            return () => {
                container.removeEventListener("scroll", throttledHandleScroll);
            };
        }
    }, [throttledHandleScroll]);

    // Each footer node sub-component owns its visibility gating; the switch only maps
    // node types to components. The parent still needs the Irctc flag for the companion
    // widgets (suggestion text, FTUE nudge) rendered below the scroll container.
    const renderFooterNode = useCallback(
        (node: FooterNode | null) => {
            // `?? {}` keeps malformed (null) nodes on the unknown-type path instead of crashing.
            const { type, text } = node ?? {};

            switch (type) {
                case PL_CART_ITEM_FOOTER_TYPE.ADD_ITEMS:
                    return (
                        <PLCartItemAddItemsNode
                            key={type}
                            text={text}
                            autoAddPlan={autoAddPlan}
                            isCartBoltEnabled={isCartBoltEnabled}
                            disableRedirectionToMenu={disableRedirectionToMenu}
                            onClick={handleAddItemsClick}
                            isCartV3={isCartV3}
                        />
                    );
                case PL_CART_ITEM_FOOTER_TYPE.COOKING_REQUESTS:
                    return (
                        <PLCartItemCookingRequestsNode
                            key={type}
                            text={text}
                            placeholder={cookingPlaceholder}
                            specialInstruction={specialInstruction}
                            isIrctcCartSession={isIrctcCartSession}
                            rxInstructionProps={rxInstructionProps}
                            onFocus={handleCookingFocus}
                            onBlur={handleCookingBlur}
                            onClick={scrollCookingInstructionsOnClick}
                            isCartV3={isCartV3}
                        />
                    );
                case PL_CART_ITEM_FOOTER_TYPE.ADD_CUTLERY:
                    return (
                        <PLCartItemCutleryNode
                            key={type}
                            title={text}
                            isIrctcCartSession={isIrctcCartSession}
                            showCutleryTile={showCutleryTile}
                            isCutleryOpted={isCutleryOpted}
                            toggleCutlery={toggleCutlery}
                            cutleryRef={cutleryRef}
                            isCartV3={isCartV3}
                        />
                    );
                case PL_CART_ITEM_FOOTER_TYPE.ADD_MESSAGE_ON_CAKE:
                    return (
                        <PLCartItemCakeNode
                            key={type}
                            cakeMessage={cakeMessage}
                            pmmBannerRef={pmmBannerRef}
                            isIrctcCartSession={isIrctcCartSession}
                        />
                    );
                default:
                    return null;
            }
        },
        [
            autoAddPlan,
            isCartBoltEnabled,
            disableRedirectionToMenu,
            handleAddItemsClick,
            cookingPlaceholder,
            specialInstruction,
            isIrctcCartSession,
            rxInstructionProps,
            handleCookingFocus,
            handleCookingBlur,
            scrollCookingInstructionsOnClick,
            showCutleryTile,
            isCutleryOpted,
            toggleCutlery,
            cutleryRef,
            cakeMessage,
            isCartV3,
        ],
    );

    if (isEmpty(footer)) {
        return null;
    }

    const hasCookingRequests = !isEmpty(cookingFooterNode) && !isIrctcCartSession;
    const shouldShowCutleryFtueNudge =
        !isEmpty(cutleryFooterNode) &&
        !isIrctcCartSession &&
        !showAddCakeMessagePill &&
        !isMagicItemsCart &&
        !isJioHotstarFlow() &&
        !isAipFlow();

    return (
        <CartItemActionsContainer>
            <FooterScrollContainer ref={containerRef}>
                {(footer as (FooterNode | null)[] | undefined)?.map(renderFooterNode)}
            </FooterScrollContainer>
            {hasCookingRequests && !rxInstructionProps.isRxInstructionsHalfCardXPEnabled && (
                <CartRestaurantSuggestionText
                    specialInstruction={specialInstruction}
                    {...rxInstructionProps}
                    placeholder={cookingPlaceholder}
                    warningText={cookingFooterNode?.warning_text}
                    onCookingInstructionsFocus={handleCookingFocus}
                    onCookingInstructionsBlur={handleCookingBlur}
                    onCookingInstructionsClick={scrollCookingInstructionsOnClick}
                />
            )}
            {shouldShowCutleryFtueNudge && (
                <CutleryFTUENudge
                    nudgeRef={nudgeRef}
                    cutleryRef={cutleryRef}
                    showNudge={nudgeClosed}
                    checked={isCutleryOpted}
                    handleShowNudge={handleShowNudge}
                />
            )}
            <CartPMMWidget
                PMMBanner={PMMBanner}
                isEditState={isEditState}
                hideArrow={isScrolled || hasCookingInstruction}
                RxInstructionsTextAreaActive={rxInstructionProps.textAreaActive}
                targetRef={pmmBannerRef}
                isBoltCart={isCartBoltEnabled}
            />
        </CartItemActionsContainer>
    );
};

export default memo(PLCartItemFooter);
