import React, { KeyboardEvent, memo, useCallback, useMemo, useState } from "react";
import { ErrorBoundary, LottieAnimation } from "@swiggy-private/core-ui";
import { HalfCard } from "@swiggy-private/dls-web-core/dist/components/HalfCard";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { format, isEmpty } from "@swiggy-private/js-utils";

import { FoodSymbolIconSvg } from "@cart-ui/widgets/food-symbol-icon";
import {
    ACCESSIBILITY_TEXTS,
    CROSS_SELL_M2_ITEM_PLACEHOLDER,
    containerIdForCrossSellM2ItemDetailsBS,
} from "@cart-ui/constants";
import { CrossSellM2ItemDetails } from "@cart-ui/components/cross-sell-m2-item-details";
import { CrossSellM2ItemDetailsBSContainer } from "@cart-ui/components/cross-sell-m2-item-details-bs-container";

import { CrossSellRestaurantProps } from "./types";
import { getAriaPriceText, getIntroLottieFinalFrame, getIntroLottieUrl } from "./helpers";
import {
    ADD_BUTTON_TEXT_COLOR,
    ADD_BUTTON_TEXT_VARIANT,
    DEFAULT_ITEM_TEXT_COLOR,
    DEFAULT_ITEM_TEXT_VARIANT,
    DEFAULT_RESTAURANT_NAME_COLOR,
    DEFAULT_RESTAURANT_NAME_VARIANT,
    ITEM_DETAILS_BS_CONTAINER_INDEX,
    ITEM_IMAGE_ARIA_LABEL,
    ITEM_TITLE_ARIA_LABEL,
    ITEM_IMAGE_CLOUDINARY_HEIGHT,
    ITEM_IMAGE_HEIGHT,
    ITEM_IMAGE_WIDTH,
    RESTAURANT_NAME_REVEAL_FRAME,
} from "./constants";
import {
    AddButton,
    Container,
    FoodIconContainer,
    Header,
    IntroLottieContainer,
    ItemImageContainer,
    ItemRow,
    ItemTitle,
    PriceContainer,
    PriceText,
    RestaurantName,
} from "./styles";

const CrossSellRestaurant = ({
    restaurantName,
    imageId,
    title,
    description,
    vegType,
    buttonText,
    prices,
    lottieFileName,
    shouldPlayIntroLottie = true,
    isIntroLottieSkipped = false,
    onIntroLottieComplete,
    onIntroLottieError,
    isAddInProgress = false,
    onAddClick,
    isCartV3 = false,
}: CrossSellRestaurantProps) => {
    const hasVegType = vegType !== undefined;
    const introLottieFinalFrame = useMemo(() => getIntroLottieFinalFrame(lottieFileName), [lottieFileName]);
    // A capped lottie renders statically on its final frame, so the name is visible up front.
    const [isRestaurantNameVisible, setIsRestaurantNameVisible] = useState(isIntroLottieSkipped);
    const [isItemDetailsOpen, setIsItemDetailsOpen] = useState(false);
    const addAriaLabel = useMemo(
        () => format(ACCESSIBILITY_TEXTS.ADD_ITEM_FOR_PRICE, title.text, getAriaPriceText(prices)),
        [title.text, prices],
    );

    // The frame event and a paused lottie land here, so the name is never hidden.
    const revealRestaurantName = useCallback(() => {
        setIsRestaurantNameVisible(true);
        onIntroLottieComplete?.();
    }, [onIntroLottieComplete]);

    // Lottie failures still reveal the name and release the overlay slot, after reporting to NR.
    const handleIntroLottieError = useCallback(() => {
        setIsRestaurantNameVisible(true);
        onIntroLottieError?.();
    }, [onIntroLottieError]);

    const openItemDetails = useCallback(() => {
        setIsItemDetailsOpen(true);
    }, []);

    const closeItemDetails = useCallback(() => {
        setIsItemDetailsOpen(false);
    }, []);

    const onItemImageKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsItemDetailsOpen(true);
        }
    }, []);

    const onItemDetailsAddClick = useCallback(() => {
        setIsItemDetailsOpen(false);
        onAddClick();
    }, [onAddClick]);

    return (
        <ErrorBoundary errorContent={null}>
            <Container isCartV3={isCartV3}>
                <Header>
                    <IntroLottieContainer>
                        <LottieAnimation
                            fileName={getIntroLottieUrl(lottieFileName)}
                            visible
                            playLottie={shouldPlayIntroLottie}
                            autoplay={shouldPlayIntroLottie}
                            loop={false}
                            playIfVisible={false}
                            backwardSpeed={1}
                            forwardSpeed={1}
                            enableFrameEvent={!isIntroLottieSkipped}
                            frame={isIntroLottieSkipped ? introLottieFinalFrame : undefined}
                            frameEventBreak={RESTAURANT_NAME_REVEAL_FRAME}
                            onFrameEventCompletion={revealRestaurantName}
                            onError={handleIntroLottieError}
                        />
                    </IntroLottieContainer>
                    {!isEmpty(restaurantName.text) && (
                        <RestaurantName
                            variant={restaurantName.variant ?? DEFAULT_RESTAURANT_NAME_VARIANT}
                            color={restaurantName.color ?? DEFAULT_RESTAURANT_NAME_COLOR}
                            maxLines={1}
                            $isVisible={isRestaurantNameVisible}
                        >
                            {restaurantName.text}
                        </RestaurantName>
                    )}
                </Header>

                <ItemRow>
                    <ItemImageContainer
                        role="button"
                        tabIndex={0}
                        aria-label={format(ITEM_IMAGE_ARIA_LABEL, title.text)}
                        onClick={openItemDetails}
                        onKeyDown={onItemImageKeyDown}
                    >
                        <Image
                            cloudinaryId={imageId}
                            errorFallbackSrc={CROSS_SELL_M2_ITEM_PLACEHOLDER}
                            fit="cover"
                            width={ITEM_IMAGE_WIDTH}
                            height={ITEM_IMAGE_HEIGHT}
                            cloudinaryHeight={ITEM_IMAGE_CLOUDINARY_HEIGHT}
                        />
                    </ItemImageContainer>

                    <ItemTitle
                        variant={title.variant ?? DEFAULT_ITEM_TEXT_VARIANT}
                        color={title.color ?? DEFAULT_ITEM_TEXT_COLOR}
                        maxLines={2}
                        role="button"
                        tabIndex={0}
                        aria-label={format(ITEM_TITLE_ARIA_LABEL, title.text)}
                        onClick={openItemDetails}
                        onKeyDown={onItemImageKeyDown}
                    >
                        {hasVegType && (
                            <FoodIconContainer>
                                <FoodSymbolIconSvg vegType={vegType} />
                            </FoodIconContainer>
                        )}
                        {title.text}
                    </ItemTitle>

                    <AddButton
                        variant="tertiary"
                        buttonSize="small"
                        isDisabled={isAddInProgress}
                        onClick={onAddClick}
                        aria-label={addAriaLabel}
                    >
                        <Text variant={ADD_BUTTON_TEXT_VARIANT} color={ADD_BUTTON_TEXT_COLOR} asElement="span">
                            {buttonText}
                        </Text>
                    </AddButton>

                    <PriceContainer>
                        {prices.map((price, index) => (
                            <PriceText
                                key={`${price.text}-${index}`}
                                variant={price.variant ?? DEFAULT_ITEM_TEXT_VARIANT}
                                color={price.color ?? DEFAULT_ITEM_TEXT_COLOR}
                                $isStrikeThrough={price.isStrikeThrough}
                            >
                                {price.text}
                            </PriceText>
                        ))}
                    </PriceContainer>
                </ItemRow>
            </Container>

            <CrossSellM2ItemDetailsBSContainer index={ITEM_DETAILS_BS_CONTAINER_INDEX} />
            {isItemDetailsOpen && (
                <ErrorBoundary errorContent={null}>
                    <HalfCard
                        isOpen={isItemDetailsOpen}
                        onClose={closeItemDetails}
                        hasCustomPadding
                        root={`#${containerIdForCrossSellM2ItemDetailsBS}_${ITEM_DETAILS_BS_CONTAINER_INDEX}`}
                        variant="v3"
                    >
                        <CrossSellM2ItemDetails
                            name={title.text}
                            imageId={imageId}
                            vegType={vegType}
                            description={description}
                            footer={{
                                prices,
                                ctaText: buttonText,
                                ctaAriaLabel: addAriaLabel,
                                isCtaDisabled: isAddInProgress,
                                onCtaClick: onItemDetailsAddClick,
                            }}
                        />
                    </HalfCard>
                </ErrorBoundary>
            )}
        </ErrorBoundary>
    );
};

export default memo(CrossSellRestaurant);
