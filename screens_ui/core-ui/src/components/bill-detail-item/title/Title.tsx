import React, { memo, ReactElement, useCallback, useEffect } from "react";

import { replaceText } from "@core-ui/helpers/HtmlFormatter";
import { isEmpty } from "@core-ui/helpers/Utils";
import { RenderingDetails } from "@swiggy-private/cart-types";
import { ElementVisibilitySensor } from "@swiggy-private/dls-web-core/dist/components/ElementVisibilitySensor";

import { Title as TitleStyled, BILL_DETAIL_LOGO_CLASS } from "../styles";
import { LINE_ITEM_LOGO_ID } from "@core-ui/constants/BillDetails";

export interface TitleProps {
    isInTooltip?: boolean;
    itemData: RenderingDetails;
    onImpressionBillTotalGrouping?: () => void;
    onImpressionBillTotalGroupingActual?: () => void;
}

export const BILL_DETAILS_CONTAINER_ID = "bill-details-container";
export const BILL_DETAILS_TITLE_KEY = "bill_heading";

const Title = ({
    itemData,
    isInTooltip = false,
    onImpressionBillTotalGrouping,
    onImpressionBillTotalGroupingActual,
}: TitleProps): ReactElement | null => {
    useEffect(() => {
        if (itemData.key === BILL_DETAILS_TITLE_KEY) {
            onImpressionBillTotalGrouping?.();
        }
    }, [onImpressionBillTotalGrouping, itemData.key]);

    const onVisivilityChange = useCallback(
        (isVisible) => {
            if (isVisible) {
                onImpressionBillTotalGroupingActual?.();
            }
        },
        [onImpressionBillTotalGroupingActual],
    );

    const displayText = itemData.display_text;
    if (isEmpty(displayText)) {
        return null;
    }

    const getID = itemData.key === BILL_DETAILS_TITLE_KEY ? BILL_DETAILS_CONTAINER_ID : undefined;

    return (
        <ElementVisibilitySensor senseOnce onVisibilityChange={onVisivilityChange}>
            <TitleStyled id={getID} $inTooltip={isInTooltip}>
                {itemData?.meta?.logoId
                    ? replaceText(
                          displayText?.replace(LINE_ITEM_LOGO_ID, itemData?.meta?.logoId),
                          BILL_DETAIL_LOGO_CLASS,
                      )
                    : displayText}
            </TitleStyled>
        </ElementVisibilitySensor>
    );
};

export default memo(Title);
