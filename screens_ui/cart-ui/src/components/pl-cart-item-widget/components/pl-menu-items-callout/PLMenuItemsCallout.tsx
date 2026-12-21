import React, { memo, useCallback, useState } from "react";

import { ElementVisibilitySensor } from "@swiggy-private/dls-web-core/dist/components/ElementVisibilitySensor";
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import PLCalloutTextNodes from "./PLCalloutTextNodes";
import PLMenuItemsCalloutHalfCard from "./PLMenuItemsCalloutHalfCard";
import {
    hasPLMenuItemsCalloutMessage,
    plMembershipTextNodesToPlainText,
    shouldShowPLMenuItemsCalloutHalfCard,
} from "./helpers";
import { Banner, MessageRow, OuterContainer, TriggerText } from "./styles";
import { PLMenuItemsCalloutProps } from "./type";

const PLMenuItemsCallout = ({ group, analyticsPayload }: PLMenuItemsCalloutProps) => {
    const [showHalfCard, setShowHalfCard] = useState(false);
    const { onItemsBannerImpression, onItemsBannerClick, onHalfCardBannerImpression, onHalfCardBannerCtaClick } =
        analyticsPayload ?? {};

    const impressionMessage = plMembershipTextNodesToPlainText(group.message);

    const onBannerImpression = useCallback(() => {
        onItemsBannerImpression?.(impressionMessage);
    }, [impressionMessage, onItemsBannerImpression]);

    const onCtaClick = useCallback(() => {
        setShowHalfCard(true);
        onItemsBannerClick?.(impressionMessage);
        onHalfCardBannerImpression?.();
    }, [impressionMessage, onItemsBannerClick, onHalfCardBannerImpression]);

    const onHalfCardClose = useCallback(
        (action: "CLOSE" | "CTA") => {
            if (action === "CTA") {
                onHalfCardBannerCtaClick?.();
            }
            setShowHalfCard(false);
        },
        [onHalfCardBannerCtaClick],
    );

    if (!hasPLMenuItemsCalloutMessage(group)) {
        return null;
    }

    const showHalfCardCta = shouldShowPLMenuItemsCalloutHalfCard(group);
    const cta = group.cta;

    const ctaVariant = cta?.properties?.dls?.textVariant ?? "V2.body3.neutral.bold";
    const ctaColor = cta?.properties?.dls?.textColor ?? "text_Med_Emphasis";

    return (
        <ElementVisibilitySensor senseOnce onVisibilityChange={onBannerImpression}>
            <OuterContainer data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.CONTAINER}>
                <Banner
                    style={group.properties?.style}
                    data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.BAU_BANNER}
                >
                    <MessageRow data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.MESSAGE}>
                        <PLCalloutTextNodes nodes={group.message} inline />
                        {showHalfCardCta && cta && (
                            <>
                                {" "}
                                <TriggerText
                                    role="button"
                                    tabIndex={0}
                                    variant={ctaVariant}
                                    color={ctaColor}
                                    style={cta.properties?.style}
                                    onClick={onCtaClick}
                                    onKeyDown={(event: React.KeyboardEvent) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            onCtaClick();
                                        }
                                    }}
                                    data-testid={PL_CART_ITEM_TEST_IDS.MENU_ITEMS_CALLOUT.CTA}
                                >
                                    {cta.text}
                                </TriggerText>
                            </>
                        )}
                    </MessageRow>
                </Banner>
                {showHalfCardCta && group.half_card && (
                    <PLMenuItemsCalloutHalfCard
                        isOpen={showHalfCard}
                        halfCard={group.half_card}
                        onClose={onHalfCardClose}
                    />
                )}
            </OuterContainer>
        </ElementVisibilitySensor>
    );
};

export default memo(PLMenuItemsCallout);
