import React, { memo, useCallback, useContext } from "react";
// contexts
import { SuperContext } from "@super-ui/contexts";
// components
import { AriaHidden, RightArrow, useEffectOnce } from "@swiggy-private/core-ui";
// constants
import { ONE_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { UX4_PRIMARY_ORANGE } from "@super-ui/constants/Color";
// types
import { FooterComms } from "@super-ui/interfaces/SwiggyOne";
// styles
import { FooterContainer, Heading, Cta, CtaText, CtaArrow } from "../styles/SuperViewDetailsFooter.styles";
import { isEmpty } from "@swiggy-private/js-utils";

interface SuperViewDetailsFooterProps {
    footerComms: FooterComms;
}

const SuperViewDetailsFooter = ({ footerComms }: SuperViewDetailsFooterProps) => {
    const {
        showDetailsFromSuperFooter,
        analyticsEvents: { onImpressionSuperViewDetailsFooterWidget, onClickSuperViewDetailsFooterWidget },
    } = useContext(SuperContext);

    const mainText = footerComms;
    const ctaText = footerComms?.cta?.text;

    const onCTAClick = useCallback(() => {
        if (typeof showDetailsFromSuperFooter === "function") {
            onClickSuperViewDetailsFooterWidget(ctaText);
            showDetailsFromSuperFooter(footerComms?.cta?.link);
        }
    }, [ctaText, footerComms, onClickSuperViewDetailsFooterWidget, showDetailsFromSuperFooter]);

    useEffectOnce(() => {
        onImpressionSuperViewDetailsFooterWidget(ctaText);
    });

    return (
        <FooterContainer data-testid={ONE_WIDGET_TEST_IDS.VIEW_DETAILS_FOOTER}>
            {/* typography/color owned by Text variant (dark-mode aware) */}
            <Heading
                asElement="span"
                variant="V2.body3.neutral.regular"
                color="text_Med_Emphasis"
                data-testid={ONE_WIDGET_TEST_IDS.VIEW_DETAILS_FOOTER_HEADING}
            >
                {mainText}
            </Heading>
            {!isEmpty(ctaText) && (
                <Cta
                    data-testid={ONE_WIDGET_TEST_IDS.VIEW_DETAILS_FOOTER_CTA}
                    onClick={onCTAClick}
                    aria-label={ctaText}
                >
                    <AriaHidden as="div">
                        <CtaText asElement="span" variant="V2.body3.neutral.bold" color="primary">
                            {ctaText}
                            <CtaArrow>
                                <RightArrow color={UX4_PRIMARY_ORANGE} />
                            </CtaArrow>
                        </CtaText>
                    </AriaHidden>
                </Cta>
            )}
        </FooterContainer>
    );
};

export default memo(SuperViewDetailsFooter);
