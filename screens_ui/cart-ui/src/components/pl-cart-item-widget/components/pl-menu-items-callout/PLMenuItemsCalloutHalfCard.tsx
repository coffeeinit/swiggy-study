import React, { memo, useCallback } from "react";

import { PLCartItemMenuItemsCalloutHalfCard } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";
import { HalfCard } from "@swiggy-private/dls-web-core/dist/components/HalfCard";
import { FullWidthButton } from "@swiggy-private/dls-web-core/dist/components/FullWidthButton";
import { isCartV3Flow } from "@swiggy-private/checkout-core";
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import PLCalloutTextNodes from "./PLCalloutTextNodes";
import { plMembershipTextNodesToPlainText } from "./helpers";
import { HalfCardContent, HalfCardDescriptionItem, HalfCardDescriptionList, HalfCardImage } from "./styles";

const HALF_CARD_CLOSE = "CLOSE";
const HALF_CARD_CTA = "CTA";

interface PLMenuItemsCalloutHalfCardProps {
    isOpen: boolean;
    halfCard: PLCartItemMenuItemsCalloutHalfCard;
    onClose: (action: typeof HALF_CARD_CLOSE | typeof HALF_CARD_CTA) => void;
}

const PLMenuItemsCalloutHalfCard = ({ isOpen, halfCard, onClose }: PLMenuItemsCalloutHalfCardProps) => {
    const isCartV3 = isCartV3Flow();
    const onDismiss = useCallback(() => onClose(HALF_CARD_CLOSE), [onClose]);
    const onCtaClick = useCallback(() => onClose(HALF_CARD_CTA), [onClose]);

    const actionText = plMembershipTextNodesToPlainText(halfCard.action ? [halfCard.action] : undefined);

    if (!isOpen) {
        return null;
    }

    return (
        <HalfCard isOpen={isOpen} onClose={onDismiss} hideCloseIcon hasCustomPadding>
            <HalfCardContent
                style={halfCard.properties?.style}
                data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.HALF_CARD}
            >
                {!isEmpty(halfCard.image_url) && (
                    <HalfCardImage
                        $imageUrl={halfCard.image_url}
                        data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.HALF_CARD_IMAGE}
                    />
                )}
                <PLCalloutTextNodes
                    nodes={halfCard.title}
                    defaultVariant="V2.heading1.neutral.black"
                    defaultColor="text_Highest_Emphasis"
                    dataTestId={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.HALF_CARD_TITLE}
                />
                {!isEmpty(halfCard.description_list) && (
                    <HalfCardDescriptionList
                        data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.HALF_CARD_DESCRIPTION}
                    >
                        {halfCard.description_list.map((paragraph, index) => (
                            <HalfCardDescriptionItem key={index}>
                                <PLCalloutTextNodes
                                    nodes={paragraph}
                                    defaultVariant="V2.body1.neutral.regular"
                                    defaultColor="text_High_Emphasis"
                                    inline
                                />
                            </HalfCardDescriptionItem>
                        ))}
                    </HalfCardDescriptionList>
                )}
                {!isEmpty(actionText) && (
                    <FullWidthButton
                        variant="primary"
                        onClick={onCtaClick}
                        cornerRadius={isCartV3 ? "halfRounded" : undefined}
                        data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.HALF_CARD_ACTION}
                    >
                        {actionText}
                    </FullWidthButton>
                )}
            </HalfCardContent>
        </HalfCard>
    );
};

export default memo(PLMenuItemsCalloutHalfCard);
