// deps
import React, { memo, ReactElement, ReactNode, useCallback, useMemo, useEffect } from "react";

// internal deps
import { BottomSheet, BottomSheetChildrenProps, isEmpty, priceInRupee } from "@swiggy-private/core-ui";

// styles
import {
    RemovePlanContainer,
    Header,
    HeaderTitle,
    Content,
    ContentContainer,
    ContentContainerTitle,
    ContentContainerBody,
    Footer,
    Actions,
    ActionsPrimaryButton,
    ActionsSecondaryButton,
    FullBackground,
} from "../styles/RemovePlan.v4.styles";

// types
import {
    PlanDetailsItem,
    RemovePlanConfirmationHalfCard,
    RemovePlanConfirmationHalfCardButton,
} from "@swiggy-private/cart-types";
import { RemovePlanMessage } from "@super-ui/interfaces/SwiggyOne";

export enum BUTTON_CTA {
    CANCEL = "Don't Remove",
    REMOVE = "Remove Plan",
}

enum PLACEHOLDERS {
    SAVINGS_VALUE = "{{svg_value}}",
    EMOJI = "{{title_unicode}}",
}
export interface RemovePlanMessageProps {
    removePlanMessage: RemovePlanMessage;
    planDetails: PlanDetailsItem;
    onClose: VoidFunction;
    onRemove: (planName: string, planPrice: string) => void;
    impressionSuperRemovePlanConfirmationHalfCard?: ({
        savingsValue,
        title,
        message,
        subMessage,
        planId,
        variant,
        initialBillAmount,
        finalBillAmount,
    }: RemovePlanConfirmationHalfCard) => void;
    impressionSuperRemovePlanConfirmationHalfCardBackButton?: ({
        planName,
        planId,
        cta,
        variant,
        initialBillAmount,
        finalBillAmount,
    }: RemovePlanConfirmationHalfCardButton) => void;
    impressionSuperRemovePlanConfirmationHalfCardRemoveButton?: ({
        planName,
        planId,
        cta,
        variant,
        initialBillAmount,
        finalBillAmount,
    }: RemovePlanConfirmationHalfCardButton) => void;
    onClickSuperRemovePlanHalfCardBackButton?: ({
        planName,
        planId,
        cta,
        variant,
        initialBillAmount,
        finalBillAmount,
    }: RemovePlanConfirmationHalfCardButton) => void;
    onClickSuperRemovePlanHalfCardRemoveButton?: ({
        planName,
        planId,
        cta,
        variant,
        initialBillAmount,
        finalBillAmount,
    }: RemovePlanConfirmationHalfCardButton) => void;
}

function RemovePlanContent(props: BottomSheetChildrenProps & RemovePlanMessageProps): ReactElement {
    const {
        title: {
            text: titleText,
            attribute_values: { unicode: titleUnicode },
        },
        content: [
            {
                title: contentTitle,
                sub_title: subTitle,
                attribute_values: { svg_value: savingsValue },
            },
        ],
    } = props.removePlanMessage;
    const { plan_id: planId, name, final_price: finalPrice } = props.planDetails;
    const {
        onRemove,
        close,
        impressionSuperRemovePlanConfirmationHalfCard,
        impressionSuperRemovePlanConfirmationHalfCardBackButton,
        impressionSuperRemovePlanConfirmationHalfCardRemoveButton,
        onClickSuperRemovePlanHalfCardRemoveButton,
        onClickSuperRemovePlanHalfCardBackButton,
    } = props;

    const onRemoveClick = useCallback(() => {
        if (typeof onRemove === "function") {
            onRemove(name, priceInRupee(finalPrice));
            onClickSuperRemovePlanHalfCardRemoveButton?.({ planName: name, planId, cta: BUTTON_CTA.REMOVE });
            close();
        }
    }, [onRemove, name, finalPrice, onClickSuperRemovePlanHalfCardRemoveButton, planId, close]);

    const onCancelClick = useCallback(() => {
        onClickSuperRemovePlanHalfCardBackButton?.({ planName: name, planId, cta: BUTTON_CTA.REMOVE });
        close();
    }, [onClickSuperRemovePlanHalfCardBackButton, name, planId, close]);

    const displayTitle = useMemo(() => {
        let emoji = "";
        if (!isEmpty(titleUnicode)) {
            emoji = String.fromCodePoint(parseInt(titleUnicode));
        }
        return titleText.replace(PLACEHOLDERS.EMOJI, emoji);
    }, [titleText, titleUnicode]);

    const [widgetTitle, message] = useMemo(() => {
        let htmlDisplayTitle;
        if (savingsValue && contentTitle.indexOf(PLACEHOLDERS.SAVINGS_VALUE) !== -1) {
            const htmlTitle = contentTitle.replace(
                PLACEHOLDERS.SAVINGS_VALUE,
                `<span class="currency">${savingsValue}</span>`,
            );
            htmlDisplayTitle = (
                <ContentContainerTitle
                    variant="V2.heading1.neutral.black"
                    color="text_Highest_Emphasis"
                    dangerouslySetInnerHTML={{ __html: htmlTitle }}
                ></ContentContainerTitle>
            );
        } else {
            htmlDisplayTitle = (
                <ContentContainerTitle variant="V2.heading1.neutral.black" color="text_Highest_Emphasis">
                    {contentTitle}
                </ContentContainerTitle>
            );
        }
        return [htmlDisplayTitle, contentTitle.replace(PLACEHOLDERS.SAVINGS_VALUE, savingsValue)];
    }, [contentTitle, savingsValue]);

    useEffect(() => {
        if (typeof impressionSuperRemovePlanConfirmationHalfCard === "function") {
            impressionSuperRemovePlanConfirmationHalfCard({
                savingsValue,
                title: displayTitle,
                message,
                subMessage: subTitle,
            });
        }
        if (typeof impressionSuperRemovePlanConfirmationHalfCardBackButton === "function") {
            impressionSuperRemovePlanConfirmationHalfCardBackButton?.({
                planName: name,
                planId,
                cta: BUTTON_CTA.CANCEL,
            });
        }
        if (typeof impressionSuperRemovePlanConfirmationHalfCardRemoveButton === "function") {
            impressionSuperRemovePlanConfirmationHalfCardRemoveButton?.({
                planName: name,
                planId,
                cta: BUTTON_CTA.REMOVE,
            });
        }
    }, [
        displayTitle,
        impressionSuperRemovePlanConfirmationHalfCard,
        impressionSuperRemovePlanConfirmationHalfCardBackButton,
        impressionSuperRemovePlanConfirmationHalfCardRemoveButton,
        message,
        name,
        planId,
        savingsValue,
        subTitle,
    ]);

    return (
        <RemovePlanContainer>
            <Header>
                <FullBackground />
                <HeaderTitle variant="V2.subheading1.neutral.bold" color="text_Highest_Emphasis">
                    {displayTitle}
                </HeaderTitle>
            </Header>
            <Content>
                <ContentContainer>
                    <div>{widgetTitle}</div>
                    <ContentContainerBody variant="V2.body2.neutral.regular" color="text_Med_Emphasis">
                        {subTitle}
                    </ContentContainerBody>
                </ContentContainer>
            </Content>
            <Footer>
                <Actions variant="V2.body1.neutral.bold" color="text_High_Emphasis">
                    <ActionsSecondaryButton onClick={onCancelClick}>{BUTTON_CTA.CANCEL}</ActionsSecondaryButton>
                    <ActionsPrimaryButton onClick={onRemoveClick}>{BUTTON_CTA.REMOVE}</ActionsPrimaryButton>
                </Actions>
            </Footer>
        </RemovePlanContainer>
    );
}
function RemovePlan(props: RemovePlanMessageProps): ReactElement {
    const { onClose } = props;
    return (
        <BottomSheet onClose={onClose} hideCloseIcon={true} hideOnOverlayClick={true}>
            {(bProps: BottomSheetChildrenProps): ReactNode => <RemovePlanContent {...bProps} {...props} />}
        </BottomSheet>
    );
}

export default memo(RemovePlan);
