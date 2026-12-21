import React, { FC, memo, useCallback, useMemo, useRef } from "react";

// components
import { PlanInfoCTA } from "../PlanInfoCTA";
import { OneTapCta } from "../OneTapCta";
import TitleWrapper from "../CartUpsellNudge/TitleWrapper";
import { ChangePlanCta } from "../ChangePlanCta";

// dls
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

// styles
import { BlackBackgroundImage } from "../CartUpsellNudge/styles";
import {
    Container,
    CtaAndPriceContainer,
    CtaWithPriceRow,
    PriceContainer,
    TextContainer,
    BasePrice,
    StandAloneWidgetWrapper,
    ChangePlanCtaContainer,
} from "./styles";

// constants
import {
    BLACK_MEMBERSHIP_BACKGROUND_ALT,
    BLACK_MEMBERSHIP_BACKGROUND_ASSET,
    CART_UPSELL_TEST_IDS,
} from "../../constants";

// helpers
import { checkCtaType, priceParser, textParser, validateCtas, findCartUpsellCTAs } from "../../helpers";
import { isEmpty } from "@swiggy-private/js-utils";

// types
import { CartUpsellNudgeAnalytics, OneMembershipHandlers } from "@super-ui/components/cart-upsell-nudge/types";
import { IRemovePlanMessage, PlanDetails, TGCTAs, TGLogoCTX } from "@swiggy-private/cart-types";
import { CTATypes } from "@super-ui/components/swiggy-one-widget-dls-wrapper";
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

interface StandAloneCartUpsellNudgeProps {
    title: string;
    logoCtx: TGLogoCTX;
    ctas: TGCTAs[];
    note: string;
    attributeValues: Record<string, string>;
    planDetails: PlanDetails;
    handlers: OneMembershipHandlers;
    setShowRemovePlanConfirmation: (value: boolean) => void;
    nudgeAnalytics: CartUpsellNudgeAnalytics;
    isBlackPlan: boolean;
    removePlanMessage: IRemovePlanMessage;
    isCartV3?: boolean;
}

const StandAloneCartUpsellNudge: FC<StandAloneCartUpsellNudgeProps> = ({
    title,
    planDetails,
    note,
    ctas,
    attributeValues,
    logoCtx,
    handlers,
    nudgeAnalytics,
    setShowRemovePlanConfirmation,
    isBlackPlan = false,
    removePlanMessage,
    isCartV3 = false,
}) => {
    const { navigateToDeeplinkGenericHelper, addSuperToCart, removeSuperFromCart } = handlers;
    // Using this ref for border line width calculation
    const titleRef = useRef<HTMLDivElement>(null);
    const { variant, text } = useMemo(() => textParser(title), [title]);

    const { basePrice, newPrice } = useMemo(() => priceParser(note), [note]);

    const { viewAllBenefits, changePlanCta, oneTapCta } = useMemo(() => findCartUpsellCTAs(ctas), [ctas]);

    const planInCart = useMemo(() => {
        if (checkCtaType(oneTapCta?.type, CTATypes.ONE_TAP_REMOVE)) {
            return String(planDetails?.plan_id);
        }
        return "";
    }, [oneTapCta?.type, planDetails.plan_id]);

    const {
        onClickViewAllBenefits,
        onClickAddPlanCta,
        onClickRemovePlanCta,
        onClickChangePlanCta,
        onImpressionChangePlanCta,
    } = nudgeAnalytics;

    // Handlers
    const handleOneTapClick = useCallback(() => {
        if (checkCtaType(oneTapCta?.type)) {
            addSuperToCart(String(planDetails?.plan_id || ""), planDetails?.type);
            onClickAddPlanCta();
        } else if (checkCtaType(oneTapCta?.type, CTATypes.ONE_TAP_REMOVE)) {
            onClickRemovePlanCta();
            if (!isEmpty(removePlanMessage)) {
                setShowRemovePlanConfirmation(true);
            } else {
                removeSuperFromCart(oneTapCta?.text || "");
                recordNREvent({
                    eventType: NEWRELIC_TABLES.EMPTY_REMOVE_PLAN_MESSAGE,
                });
            }
        }
    }, [
        addSuperToCart,
        onClickAddPlanCta,
        onClickRemovePlanCta,
        oneTapCta?.type,
        planDetails?.plan_id,
        planDetails?.type,
        setShowRemovePlanConfirmation,
        removePlanMessage,
        removeSuperFromCart,
        oneTapCta?.text,
    ]);

    const handlePlanInfoCTA = useCallback(() => {
        if (!isEmpty(viewAllBenefits) && !isEmpty(viewAllBenefits.link)) {
            navigateToDeeplinkGenericHelper(viewAllBenefits.link);
            onClickViewAllBenefits();
        }
    }, [navigateToDeeplinkGenericHelper, onClickViewAllBenefits, viewAllBenefits]);

    const areCtasValid = useMemo(() => validateCtas(ctas), [ctas]);

    if (!areCtasValid) {
        return null;
    }

    return (
        <StandAloneWidgetWrapper isCartV3={isCartV3}>
            <Container isBlackPlan={isBlackPlan} data-testid={CART_UPSELL_TEST_IDS.NUDGE} isCartV3={isCartV3}>
                {isBlackPlan && (
                    <BlackBackgroundImage>
                        <Image cloudinaryId={BLACK_MEMBERSHIP_BACKGROUND_ASSET} alt={BLACK_MEMBERSHIP_BACKGROUND_ALT} />
                    </BlackBackgroundImage>
                )}
                <TextContainer data-testid={CART_UPSELL_TEST_IDS.TITLE}>
                    <TitleWrapper
                        variant={variant}
                        text={text}
                        logoCtx={logoCtx}
                        planDetails={planDetails}
                        titleRef={titleRef}
                    />
                    <CtaAndPriceContainer>
                        {!isEmpty(viewAllBenefits) && (
                            <PlanInfoCTA
                                text={viewAllBenefits?.text}
                                handler={handlePlanInfoCTA}
                                variant={variant}
                                attributeValues={attributeValues}
                            />
                        )}
                    </CtaAndPriceContainer>
                    {!isEmpty(changePlanCta) && (
                        <ChangePlanCtaContainer>
                            <ChangePlanCta
                                {...changePlanCta}
                                isBlackPlan={isBlackPlan}
                                handlers={handlers}
                                planId={planDetails?.plan_id}
                                planInCart={planInCart}
                                onImpressionChangePlanCta={onImpressionChangePlanCta}
                                onClickChangePlanCta={onClickChangePlanCta}
                                isStandAloneWidget={true}
                            />
                        </ChangePlanCtaContainer>
                    )}
                </TextContainer>

                {!isEmpty(oneTapCta) && (
                    <CtaWithPriceRow newPrice={newPrice}>
                        <OneTapCta
                            {...oneTapCta}
                            handleOneTapClick={handleOneTapClick}
                            isBlackPlan={isBlackPlan}
                            isCartV2={true}
                        />
                        {!isEmpty(newPrice) && (
                            <PriceContainer isShownPrice={!!newPrice || !!basePrice}>
                                {!isEmpty(basePrice) && (
                                    <BasePrice
                                        variant="V2.caption.neutral.medium"
                                        color="text_Med_Emphasis"
                                        dangerouslySetInnerHTML={{ __html: basePrice }}
                                        textAlign="right"
                                    />
                                )}

                                <Text
                                    variant={isCartV3 ? "V2.body3.neutral.medium" : "V2.body2.neutral.medium"}
                                    color="text_High_Emphasis"
                                    dangerouslySetInnerHTML={{ __html: newPrice }}
                                    textAlign="right"
                                />
                            </PriceContainer>
                        )}
                    </CtaWithPriceRow>
                )}
            </Container>
        </StandAloneWidgetWrapper>
    );
};

export default memo(StandAloneCartUpsellNudge);
