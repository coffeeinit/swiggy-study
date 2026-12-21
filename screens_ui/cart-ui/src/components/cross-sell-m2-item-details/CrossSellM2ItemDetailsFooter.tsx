import React, { memo } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { CrossSellM2ItemDetailsFooterProps } from "./types";
import {
    FOOTER_PRICE_TEXT_COLOR,
    FOOTER_PRICE_TEXT_VARIANT,
    STRIKETHROUGH_FOOTER_PRICE_TEXT_COLOR,
    STRIKETHROUGH_FOOTER_PRICE_TEXT_VARIANT,
} from "./constants";
import { Footer, FooterPrices, FooterPriceText } from "./CrossSellM2ItemDetails.style";
import { AddButton } from "./styles";

const CrossSellM2ItemDetailsFooter = ({
    prices,
    ctaText,
    ctaAriaLabel,
    isCtaDisabled = false,
    onCtaClick,
}: CrossSellM2ItemDetailsFooterProps) => (
    <>
        <Footer>
            <FooterPrices>
                {prices.map((price, index) => (
                    <FooterPriceText
                        key={`${price.text}-${index}`}
                        variant={
                            price.isStrikeThrough ? STRIKETHROUGH_FOOTER_PRICE_TEXT_VARIANT : FOOTER_PRICE_TEXT_VARIANT
                        }
                        color={price.isStrikeThrough ? STRIKETHROUGH_FOOTER_PRICE_TEXT_COLOR : FOOTER_PRICE_TEXT_COLOR}
                        $isStrikeThrough={price.isStrikeThrough}
                    >
                        {price.text}
                    </FooterPriceText>
                ))}
            </FooterPrices>
            <AddButton
                variant="small"
                buttonSize="small"
                buttonType="outline"
                isDisabled={isCtaDisabled}
                onClick={onCtaClick}
                aria-label={ctaAriaLabel}
            >
                <Text variant="V2.subheading1.neutral.bold" color="positive">
                    {ctaText}
                </Text>
            </AddButton>
        </Footer>
    </>
);

export default memo(CrossSellM2ItemDetailsFooter);
