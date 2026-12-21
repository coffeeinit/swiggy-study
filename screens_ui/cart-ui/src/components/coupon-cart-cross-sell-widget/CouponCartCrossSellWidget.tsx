import React, { MouseEvent, memo, useCallback, useMemo } from "react";

import { useEffectOnce } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { COUPON_CART_CROSS_SELL_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { ButtonChip } from "@swiggy-private/dls-web-core/dist/components/Chips/ButtonChip";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import { ItemPrice } from "@cart-ui/components/food-item/components/ItemPrice";

import { CouponCartCrossSellWidgetProps } from "./types";
import { getCouponCartCrossSellWidgetViewProps } from "./helpers";
import {
    Container,
    ImageWrapper,
    StyledImage,
    DetailsBlock,
    TextBlock,
    Actions,
    CtaButtonWrapper,
    PriceBlock,
} from "./styles";

export const CouponCartCrossSellWidget = memo(function CouponCartCrossSellWidget({
    content,
    isLocked = false,
    isAdded = false,
    updating = false,
    onAdd,
    onRemove,
    onImpression,
}: CouponCartCrossSellWidgetProps) {
    const theme = useTheme();
    const viewProps = useMemo(
        () =>
            getCouponCartCrossSellWidgetViewProps({
                content,
                isLocked,
                isAdded,
                updating,
            }),
        [content, isLocked, isAdded, updating],
    );

    useEffectOnce(() => {
        onImpression?.();
    });

    const handleAdd = useCallback(() => {
        if (isLocked || updating || isAdded) return;
        onAdd?.();
    }, [isLocked, updating, isAdded, onAdd]);

    const handleRemove = useCallback(() => {
        if (updating) return;
        onRemove?.();
    }, [updating, onRemove]);

    const handleCtaClick = useCallback(
        (_event: MouseEvent<HTMLDivElement>) => {
            if (viewProps.isCtaDisabled) return;
            if (isAdded) {
                handleRemove();
                return;
            }
            handleAdd();
        },
        [viewProps.isCtaDisabled, isAdded, handleAdd, handleRemove],
    );

    return (
        <Container
            cornerRadius="medium"
            background="background_Primary"
            stroke="border_Subtle_Secondary"
            data-testid={COUPON_CART_CROSS_SELL_TEST_IDS.WIDGET}        >
            {!isEmpty(viewProps.imageCloudinaryId) && (
                <ImageWrapper borderRadius={viewProps.imageBorderRadius}>
                    <StyledImage
                        cloudinaryId={viewProps.imageCloudinaryId}
                        width={theme.spacing.x14}
                        height={theme.spacing.x14}
                        lazyLoad={false}
                        fit="cover"
                        background="background_Secondary"
                    />
                </ImageWrapper>
            )}

            <DetailsBlock>
                <TextBlock>
                    {!isEmpty(content.title?.text) && (
                        <Text
                            variant={viewProps.titleVariant}
                            color={viewProps.titleColor}
                            style={viewProps.titleStyle}
                            data-testid={COUPON_CART_CROSS_SELL_TEST_IDS.TITLE}
                        >
                            {content.title?.text}
                        </Text>
                    )}
                    {!isEmpty(content.sub_title?.text) && (
                        <Text
                            variant={viewProps.subTitleVariant}
                            color={viewProps.subTitleColor}
                            style={viewProps.subTitleStyle}
                            data-testid={COUPON_CART_CROSS_SELL_TEST_IDS.SUB_TITLE}
                        >
                            {content.sub_title?.text}
                        </Text>
                    )}
                </TextBlock>

                <Actions>
                    <CtaButtonWrapper
                        labelColor={viewProps.ctaColor}
                        iconOnLeft={viewProps.iconOnLeft}
                        showQtyButtonShadow={viewProps.showQtyButtonShadow}
                        iconSize={viewProps.chipIconSize}
                        data-testid={
                            isAdded ? COUPON_CART_CROSS_SELL_TEST_IDS.REMOVE : COUPON_CART_CROSS_SELL_TEST_IDS.CTA
                        }
                    >
                        <ButtonChip
                            label={viewProps.ctaText}
                            iconName={viewProps.chipIconName}
                            disabled={viewProps.isCtaDisabled}
                            onClick={handleCtaClick}
                        />
                    </CtaButtonWrapper>

                    {viewProps.shouldShowPriceBlock && (
                        <PriceBlock data-testid={COUPON_CART_CROSS_SELL_TEST_IDS.FINAL_PRICE}>
                            <ItemPrice
                                itemPrice={Number(viewProps.basePrice ?? viewProps.finalPrice ?? 0)}
                                finalPrice={Number(
                                    viewProps.hasFinalPrice ? viewProps.finalPrice! : (viewProps.basePrice ?? 0),
                                )}
                                freeQuantity={0}
                                dontFormatPrice
                                withoutMargin
                                isFreeItem={viewProps.isFree}
                                customPriceColor={viewProps.isFree ? "special_positive" : "text_High_Emphasis"}
                            />
                        </PriceBlock>
                    )}
                </Actions>
            </DetailsBlock>
        </Container>
    );
});
