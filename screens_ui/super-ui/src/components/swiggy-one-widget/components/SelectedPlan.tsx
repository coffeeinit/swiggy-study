// deps
import React, { useMemo, useCallback, memo, RefObject, useEffect } from "react";

// internal deps
import { ScreenReaderOnly, format, priceInRupee, RightArrow, isEmpty } from "@swiggy-private/core-ui";

// interfaces
import { PlanDetailsItem, RenderingDetails } from "@swiggy-private/cart-types";
import { AddSuperProps } from "@super-ui/interfaces";

// constants
import { TEXTS, ACCESSIBLITY_TEXTS, SELECTED_PLAN_MODE } from "@super-ui/constants/SwiggyOne";
import { ONE_WIDGET_TEST_IDS } from "@super-ui/test-ids/one-widget";

// helpers
import { getPrefixedTestId } from "@super-ui/helpers/String";

// styles
import {
    PlanContainer,
    PlanDetail,
    PlanDetailName,
    PlanChange,
    PlanChangeArrow,
    PlanAdd,
    PlanRemove,
    PlanPrice,
    PlanPriceBase,
    PlanPriceFinal,
} from "../styles/SelectedPlan.v4.styles";

interface PlanCta {
    type?: string;
    text?: string;
    link?: string;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    visible_message?: string;
}

export interface SelectedPlanProps {
    itemData: RenderingDetails;
    planDetails: PlanDetailsItem;
    cta: PlanCta;
    addSuper: (addSuperProps: AddSuperProps) => void;
    removeSuper: (planId: string, planName: string, planPrice: string) => void;
    changeSuper: (plan: PlanDetailsItem, ctaLink: string, isOneTap: boolean) => void;
    impressionSuperChangePlan?: (
        planName: string,
        ctaLink: string,
        planPrice: string,
        itemData: RenderingDetails,
    ) => void;
    impressionSuperOneTapAddNudge?: (payload: {
        title: string;
        ctaText: string;
        planId: string;
        planName: string;
        planPrice: string;
        subtitle?: string;
    }) => void;
    changeSuperBtnRef: RefObject<HTMLButtonElement> | RefObject<HTMLDivElement>;
    testIdPrefix?: string;
    mode?: string;
    showViewDetailsFooter: boolean;
}

const SelectedPlan: React.FC<SelectedPlanProps> = ({
    itemData,
    planDetails,
    cta,
    addSuper,
    removeSuper,
    changeSuper,
    impressionSuperChangePlan,
    impressionSuperOneTapAddNudge,
    changeSuperBtnRef,
    testIdPrefix,
    mode,
    showViewDetailsFooter,
}: SelectedPlanProps) => {
    const { name, base_price: basePrice, final_price: finalPrice, plan_id: planId } = planDetails;

    useEffect(() => {
        if (typeof impressionSuperChangePlan === "function") {
            impressionSuperChangePlan(name, cta?.link || "--", priceInRupee(finalPrice), itemData);
        }
        if (typeof impressionSuperOneTapAddNudge === "function" && mode === SELECTED_PLAN_MODE.ADD) {
            impressionSuperOneTapAddNudge({
                title: itemData.display_text,
                ctaText: TEXTS.ADD,
                planId,
                planName: name,
                planPrice: priceInRupee(finalPrice),
            });
        }
    }, [name, finalPrice, itemData, impressionSuperChangePlan, impressionSuperOneTapAddNudge, mode, planId, cta?.link]);

    const getScreenReaderText = useMemo(() => {
        if (basePrice !== finalPrice) {
            return format(ACCESSIBLITY_TEXTS.COST_WITH_DISCOUNT, priceInRupee(basePrice), priceInRupee(finalPrice));
        }
        return format(ACCESSIBLITY_TEXTS.COST, priceInRupee(finalPrice));
    }, [basePrice, finalPrice]);

    const [selectionContainerTestId, changeBtnTestId, removeBtnTestId, addBtnTestId]: string[] = useMemo(
        () => [
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.SELECT_CONTAINER, testIdPrefix),
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.CHANGE_PLAN, testIdPrefix),
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.REMOVE_PLAN, testIdPrefix),
            getPrefixedTestId(ONE_WIDGET_TEST_IDS.ADD_PLAN, testIdPrefix),
        ],
        [testIdPrefix],
    );

    const onRemoveClick = useCallback(() => {
        if (typeof removeSuper === "function") {
            removeSuper(planId, name, priceInRupee(finalPrice));
        }
    }, [removeSuper, planId, name, finalPrice]);

    const onAddClick = useCallback(() => {
        if (typeof addSuper === "function") {
            const addSuperProps: AddSuperProps = {
                title: itemData.display_text,
                subtitle: itemData.meta?.subtitles?.[0] || "",
                cta: TEXTS.ADD,
                plan: planDetails,
            };
            addSuper(addSuperProps);
        }
    }, [addSuper, itemData.display_text, itemData.meta, planDetails]);

    const onChangeClick = useCallback(() => {
        if (typeof changeSuper === "function") {
            changeSuper(planDetails, cta?.link || "", mode === SELECTED_PLAN_MODE.ADD);
        }
    }, [changeSuper, cta, mode, planDetails]);

    return (
        <PlanContainer data-testid={selectionContainerTestId} withFooter={showViewDetailsFooter}>
            <PlanDetail>
                <ScreenReaderOnly text={format(ACCESSIBLITY_TEXTS.ONE_SUBSCRIPTION, name)} />
                <PlanDetailName variant="V2.body2.neutral.bold" color="text_High_Emphasis" aria-hidden="true">
                    {name}
                </PlanDetailName>
                {/* if loyalty is not sending any cta?.text stop showing this in UI */}
                {!isEmpty(cta?.text) && (
                    <PlanChange
                        aria-label={cta?.text || TEXTS.CHANGE_PLAN}
                        onClick={onChangeClick}
                        ref={changeSuperBtnRef as RefObject<HTMLButtonElement>}
                        data-testid={changeBtnTestId}
                    >
                        {cta?.text || TEXTS.CHANGE_PLAN}
                        <PlanChangeArrow>
                            <RightArrow />
                        </PlanChangeArrow>
                    </PlanChange>
                )}
            </PlanDetail>
            {mode === SELECTED_PLAN_MODE.REMOVE && (
                <PlanRemove onClick={onRemoveClick} data-testid={removeBtnTestId}>
                    {TEXTS.REMOVE}
                </PlanRemove>
            )}
            {mode === SELECTED_PLAN_MODE.ADD && (
                <PlanAdd onClick={onAddClick} data-testid={addBtnTestId}>
                    {TEXTS.ADD}
                </PlanAdd>
            )}
            <PlanPrice>
                <ScreenReaderOnly text={getScreenReaderText} />
                {basePrice !== finalPrice && (
                    <PlanPriceBase
                        asElement="span"
                        variant="V2.caption.neutral.medium"
                        color="text_Low_Emphasis"
                        aria-hidden="true"
                    >
                        {priceInRupee(basePrice)}
                    </PlanPriceBase>
                )}
                <PlanPriceFinal
                    asElement="span"
                    variant="V2.body2.neutral.medium"
                    color="text_High_Emphasis"
                    aria-hidden="true"
                >
                    {priceInRupee(finalPrice)}
                </PlanPriceFinal>
            </PlanPrice>
        </PlanContainer>
    );
};

export default memo(SelectedPlan);
