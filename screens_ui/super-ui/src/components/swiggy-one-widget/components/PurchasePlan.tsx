// deps
import React, { useCallback, memo, useMemo } from "react";
import { useTheme } from "styled-components";

// internal deps
import { format } from "@swiggy-private/js-utils";
import { isEmpty, useEffectOnce, RightArrow } from "@swiggy-private/core-ui";

// components
import OfferBadge from "./OfferBadge";

// interfaces
import { RenderingDetails } from "@swiggy-private/cart-types";
import { ONE_WIDGET_TEST_IDS } from "@super-ui/test-ids/one-widget";

// helpers
import { getPrefixedTestId } from "@super-ui/helpers/String";

// styles
import {
    PurchasePlanContainer,
    ContainerCta,
    Subtitle,
    Price,
    PriceBasePrice,
    PriceFinalPrice,
    Cta,
    CtaText,
    CtaArrow,
} from "../styles/PurchasePlan.v4.styles";
import { PRICE_WITH_SYMBOL } from "@super-ui/constants";
import { UX4_PRIMARY_BLACK } from "@super-ui/constants/Color";

export interface PurchasePlanProps {
    itemData: RenderingDetails;
    impressionSuperNudge?: (title: string, ctaText: string, subtitle?: string, ctaLink?: string) => void;
    impressionSuperOfferBadge?: (offerText: string) => void;
    onItemClick?: (itemType: string, itemData?: RenderingDetails) => void;
    offerBadgeText?: string;
    testIdPrefix?: string;
    isOneTapPlan?: boolean;
    price?: {
        basePrice: string;
        finalPrice: string;
    };
}

const PurchasePlan: React.FC<PurchasePlanProps> = ({
    itemData,
    onItemClick,
    price,
    offerBadgeText,
    testIdPrefix,
    isOneTapPlan,
    impressionSuperNudge,
    impressionSuperOfferBadge,
}: PurchasePlanProps) => {
    const theme = useTheme();
    const { display_text: displayText, meta: { cta = null, subtitles = [] } = {} } = itemData;
    const isPriceEmpty = isEmpty(price);

    const onCTAClick = useCallback(() => {
        if (typeof onItemClick === "function") {
            onItemClick(itemData.key?.toUpperCase(), itemData);
        }
    }, [itemData, onItemClick]);

    const [buttonTestId, badgeTestId]: string[] = useMemo(
        () => [
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.PURCHASE_PLAN, testIdPrefix),
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.BADGE, testIdPrefix),
        ],
        [testIdPrefix],
    );

    const showSubtitles = useMemo(() => subtitles.length !== 0, [subtitles]);

    useEffectOnce(() => {
        if (!isEmpty(cta)) {
            impressionSuperNudge?.(displayText, cta.text, subtitles?.[0], cta?.link || "-");
        }
    });

    const basePrice = format(PRICE_WITH_SYMBOL, price?.basePrice);
    const finalPrice = format(PRICE_WITH_SYMBOL, price?.finalPrice);
    const shouldShowBasePrice = price?.basePrice !== price?.finalPrice;

    return (
        <PurchasePlanContainer>
            {showSubtitles && !isEmpty(subtitles) && (
                <Subtitle
                    className={!isPriceEmpty ? "withPrice" : ""}
                    variant="V2.body2.neutral.regular"
                    color="text_Med_Emphasis"
                >
                    {subtitles[0]}
                </Subtitle>
            )}
            {!isEmpty(price) && (
                <Price>
                    {shouldShowBasePrice && (
                        <PriceBasePrice variant="V2.caption.neutral.medium" color="text_Med_Emphasis">
                            {basePrice}
                        </PriceBasePrice>
                    )}
                    <PriceFinalPrice variant="V2.subheading1.neutral.bold" color="text_High_Emphasis">
                        {finalPrice}
                    </PriceFinalPrice>
                </Price>
            )}

            <ContainerCta>
                {!isEmpty(cta) && (
                    <Cta
                        withPrice={!isPriceEmpty}
                        className={!showSubtitles ? "only" : ""}
                        onClick={onCTAClick}
                        aria-label={cta.text}
                        data-testid={buttonTestId}
                    >
                        <CtaText variant="V2.body2.neutral.bold" color={isPriceEmpty ? "primary" : "text_Med_Emphasis"}>
                            {cta.text}
                        </CtaText>
                        <CtaArrow>
                            {/* no-price arrow follows the CTA text token (primary = #FF5200, mode-aware);
                                priced arrow keeps legacy #686a6d — no DLS token within tolerance (DLS-GAP) */}
                            <RightArrow
                                strokeWidth={2}
                                color={isPriceEmpty ? theme.colors[theme.colorMode].primary : UX4_PRIMARY_BLACK}
                            />
                        </CtaArrow>
                    </Cta>
                )}
                {!isEmpty(offerBadgeText) && (
                    <OfferBadge
                        text={offerBadgeText || ""}
                        impressionSuperOfferBadge={impressionSuperOfferBadge}
                        testId={badgeTestId}
                        isOneTapPlan={isOneTapPlan}
                    />
                )}
            </ContainerCta>
        </PurchasePlanContainer>
    );
};

export default memo(PurchasePlan);
