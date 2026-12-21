// deps
import React, { memo, useCallback } from "react";

// internal deps
import { IRemovePlanMessage, SavingsCornerFooterStripData, SavingsLineItemData } from "@swiggy-private/cart-types";
import { ErrorBoundary } from "@swiggy-private/core-ui";
import { SAVINGS_CORNER_TEXT_CONTAINER, SAVINGS_V2_CONTAINER } from "@swiggy-private/cart-test-ids";
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";
import { getNRErrorInfo, isEmpty } from "@swiggy-private/js-utils";

// components
import { SavingsLineItem } from "./components/savings-line-item";
import { SavingsCornerFooterStrip } from "./components/savings-corner-footer-strip";

// styles
import { BorderDiv, CardContainerWrapper, TextWrapper } from "./SavingsUIRenderer.style";

// constants
import { SAVINGS_CORNER } from "@cart-ui/constants";

interface IProps {
    renderingData: SavingsLineItemData[];
    removePlanMessage: IRemovePlanMessage;
    hideSectionTitle: boolean;
    footerStrip?: SavingsCornerFooterStripData;
    isCartV3?: boolean;
}

const SavingsUIRenderer = ({
    renderingData,
    removePlanMessage,
    hideSectionTitle,
    footerStrip,
    isCartV3 = false,
}: IProps) => {
    const lastItemHasSubtext = !isEmpty(renderingData[renderingData.length - 1]?.bottomText);
    const onError = useCallback((error?: Error, errorInfo?: React.ErrorInfo) => {
        const errorEvents = getNRErrorInfo(error, errorInfo);

        recordNREvent({
            eventType: NEWRELIC_TABLES.CHECKOUT_WEB_ERROR_BOUNDARY,
            widgetType: "SAVINGS_SECTION_RENDERER",
            ...errorEvents,
        });
    }, []);

    return (
        <ErrorBoundary errorFallback={onError}>
            <CardContainerWrapper cornerRadius="medium" data-testid={SAVINGS_V2_CONTAINER}>
                {!hideSectionTitle && !isCartV3 && (
                    <TextWrapper
                        asElement="h2"
                        variant="V2.overline.neutral.bold_spaced"
                        color="text_Low_Emphasis"
                        data-testid={SAVINGS_CORNER_TEXT_CONTAINER}
                        aria-label={SAVINGS_CORNER}
                    >
                        {SAVINGS_CORNER}
                    </TextWrapper>
                )}

                {renderingData.map((itemData, index) => {
                    const key = itemData.title.value ?? itemData.subtitle?.value ?? index;

                    return (
                        <React.Fragment key={key}>
                            <SavingsLineItem
                                removePlanMessage={removePlanMessage}
                                SavingsLineItemData={itemData}
                                isCartV3={isCartV3}
                            />
                            {index !== renderingData.length - 1 && <BorderDiv />}
                        </React.Fragment>
                    );
                })}

                <SavingsCornerFooterStrip
                    data={footerStrip}
                    tightenTopSpacing={isCartV3 && lastItemHasSubtext}
                    isCartV3={isCartV3}
                />
            </CardContainerWrapper>
        </ErrorBoundary>
    );
};

export default memo(SavingsUIRenderer);
