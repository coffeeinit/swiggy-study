import React, { memo, useCallback, useEffect, useRef, useState } from "react";

// components
import { AddButton } from "../../../food-item/components/AddButton";
import { OutOfStockIconv4 } from "../../../food-item/icons";
import { CartItemName } from "../cart-item-name";
import { CartItemPrice } from "../cart-item-price";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { AddButtonSlot, NameSlot, OOSRemoveButton, OfferLimitText, PriceSlot, Row, UnavailableText } from "./styles";
import { CartItemRowProps } from "./type";

const SHAKE_DURATION_MS = 300;

const CartItemRow = ({
    name,
    selectedAddons,
    selectedVariants,
    price,
    quantity = 0,
    unavailable = false,
    updating = false,
    customisable = false,
    isFreebie = false,
    flushBottom = false,
    offerLimitMessage,
    onQuantityChange,
    onCustomise,
    onRemoveUnavailable,
    isCartV3 = false,
}: CartItemRowProps) => {
    const hasOfferLimit = !isEmpty(offerLimitMessage?.text);
    const [isLimitTextShaking, setIsLimitTextShaking] = useState(false);
    const shakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (shakeTimeoutRef.current) {
                clearTimeout(shakeTimeoutRef.current);
            }
        },
        [],
    );

    // AddButton intercepts disabled increments (haptic + this callback), so the
    // limit text shake is the only feedback the row needs to add.
    const handleMaxQuantityReached = useCallback(() => {
        if (!hasOfferLimit) {
            return;
        }

        if (shakeTimeoutRef.current) {
            clearTimeout(shakeTimeoutRef.current);
        }
        setIsLimitTextShaking(true);
        shakeTimeoutRef.current = setTimeout(() => setIsLimitTextShaking(false), SHAKE_DURATION_MS);
    }, [hasOfferLimit]);

    const shouldShowQuantityStepper = !unavailable && !isFreebie;
    const shouldShowActionSlot = unavailable || !isFreebie;

    return (
        <Row
            $unavailable={unavailable}
            isFreebie={isFreebie}
            $flushBottom={flushBottom}
            data-testid={PL_CART_ITEM_TEST_IDS.ROW.CONTAINER}
        >
            <NameSlot>
                <CartItemName
                    name={name}
                    selectedAddons={selectedAddons}
                    selectedVariants={selectedVariants}
                    customisable={customisable}
                    isFreebie={isFreebie}
                    onCustomise={onCustomise}
                />
            </NameSlot>
            {shouldShowActionSlot ? (
                <AddButtonSlot>
                    {unavailable ? (
                        <UnavailableText variant="V2.caption.neutral.bold" color="text_Low_Emphasis">
                            Unavailable
                        </UnavailableText>
                    ) : null}
                    {shouldShowQuantityStepper ? (
                        <>
                            <AddButton
                                quantity={quantity}
                                updating={updating}
                                onQuantityChange={onQuantityChange}
                                disableIncrement={hasOfferLimit}
                                customBorderColor={
                                    hasOfferLimit ? offerLimitMessage?.properties?.dls?.textColor : undefined
                                }
                                onMaxQuantityReached={handleMaxQuantityReached}
                                isCartV3={isCartV3}
                            />
                            {hasOfferLimit && (
                                <OfferLimitText
                                    variant={
                                        offerLimitMessage?.properties?.dls?.textVariant ?? "V2.body3.neutral.regular"
                                    }
                                    color={offerLimitMessage?.properties?.dls?.textColor}
                                    style={offerLimitMessage?.properties?.style}
                                    maxLines={2}
                                    $shaking={isLimitTextShaking}
                                    data-testid={PL_CART_ITEM_TEST_IDS.ROW.OFFER_LIMIT_TEXT}
                                >
                                    {offerLimitMessage?.text}
                                </OfferLimitText>
                            )}
                        </>
                    ) : null}
                </AddButtonSlot>
            ) : null}
            {unavailable ? (
                <OOSRemoveButton
                    type="button"
                    aria-label="Remove out of stock item"
                    disabled={updating}
                    onClick={onRemoveUnavailable}
                    data-testid={PL_CART_ITEM_TEST_IDS.ROW.OOS_REMOVE_BUTTON}
                >
                    <OutOfStockIconv4 />
                </OOSRemoveButton>
            ) : (
                <PriceSlot $freebie={isFreebie}>
                    <CartItemPrice price={price} />
                </PriceSlot>
            )}
        </Row>
    );
};

export default memo(CartItemRow);
