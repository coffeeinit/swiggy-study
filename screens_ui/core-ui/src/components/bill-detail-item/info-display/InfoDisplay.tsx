import React, { memo, ReactElement, useMemo } from "react";
import { getInfoTextFontStyles, getPositiveColorText } from "@core-ui/helpers/BillDetailsHelper";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { ItemValue } from "../item-value";
import { Icon } from "../item-value/components/Icon";
import { isEmpty, checkIfNumber } from "@core-ui/helpers/Utils";
import { replaceText } from "@core-ui/helpers/HtmlFormatter";
import { RenderingDetails } from "@swiggy-private/cart-types";

import {
    Display as DisplayBase,
    Row,
    RowValue,
    RowDisplayText,
    BILL_DETAIL_LOGO_CLASS,
} from "../styles";

interface InfoDisplay {
    itemData: RenderingDetails;
    isInTooltip?: boolean;
    isNested?: boolean;
}

const InfoDisplay = ({ itemData, isInTooltip = false, isNested = false }: InfoDisplay): ReactElement => {
    const { value, intermediateText, meta, icon } = itemData;

    const isIntermediateTextNumber = useMemo((): boolean => checkIfNumber(intermediateText), [intermediateText]);

    const Name = useMemo(
        () => <RowDisplayText>{replaceText(itemData.display_text || "", BILL_DETAIL_LOGO_CLASS)}</RowDisplayText>,
        [itemData.display_text],
    );

    const Value = useMemo(() => {
        return (
            <ItemValue
                value={value}
                intermediateText={intermediateText}
                withRupeePrefix={isIntermediateTextNumber}
                isNegative={itemData.is_negative == 1}
                meta={meta}
                icon={!isNested ? icon : ""}
                isInTooltip={isInTooltip}
                itemKey={itemData.key}
                isNested={isNested}
            />
        );
    }, [
        value,
        intermediateText,
        isIntermediateTextNumber,
        itemData.is_negative,
        itemData.key,
        meta,
        isNested,
        icon,
        isInTooltip,
    ]);

    const SecondaryText = useMemo(() => {
        if (isEmpty(itemData.info_text)) {
            return null;
        }

        const style = getInfoTextFontStyles(itemData);

        return (
            <div
                style={style}
                // TODO: to update to generic contract post release
                dangerouslySetInnerHTML={{ __html: getPositiveColorText(itemData.info_text, itemData.key) }}
            />
        );
    }, [itemData, isInTooltip, isNested]);

    return (
        <DisplayBase $inTooltip={isNested ? undefined : isInTooltip} $inTooltipNested={isNested}>
            <Row $noGap={isNested}>
                <Text
                    variant={!isNested ? "V2.body2.neutral.medium" : "V2.body3.neutral.medium"}
                    color={!isNested ? "text_Med_Emphasis" : "text_Low_Emphasis"}
                >
                    {Name}
                </Text>
                <RowValue>{Value}</RowValue>
                {isNested && <Icon icon={icon} />}
            </Row>
            <Text variant={"V2.overline.neutral.regular"} color={!isNested ? "text_Low_Emphasis" : "text_disabled"}>
                {SecondaryText}
            </Text>
        </DisplayBase>
    );
};

export default memo(InfoDisplay);
