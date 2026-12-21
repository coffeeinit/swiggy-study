import React, { memo, ReactElement } from "react";
import { isEmpty } from "@swiggy-private/js-utils";

import { Icon } from "./components/Icon";
import IntermediateText from "./components/intermediate-text/IntermediateText";
import { ValueText } from "./components/value-text";
import { RenderingDetailsMeta } from "@swiggy-private/cart-types";

import { DisplayValue, DisplayValueInTooltip } from "../styles";

interface ItemValueProps {
    itemKey: string;
    value?: string | number;
    intermediateText?: string;
    isNegative?: boolean;
    meta?: RenderingDetailsMeta;
    icon?: string;
    isInTooltip?: boolean;
    withRupeePrefix?: boolean;
    onItemClick?: VoidFunction;
    isNested?: boolean;
}

const ItemValue = ({
    itemKey,
    icon,
    intermediateText,
    meta = {},
    value,
    isNegative = false,
    isInTooltip = false,
    withRupeePrefix,
    onItemClick,
    isNested,
}: ItemValueProps): ReactElement | null => {
    if (isEmpty(value)) {
        return null;
    }

    const ValueContainer = isInTooltip ? DisplayValueInTooltip : DisplayValue;

    return (
        <ValueContainer onClick={onItemClick} data-testid={`${itemKey}_ITEM_VALUE`}>
            <Icon icon={icon} />
            <IntermediateText
                meta={meta}
                withRupeePrefix={withRupeePrefix}
                intermediateText={intermediateText}
                isNested={isNested}
            />
            <ValueText value={value} isNegative={isNegative} meta={meta} itemKey={itemKey} />
        </ValueContainer>
    );
};

export default memo(ItemValue);
