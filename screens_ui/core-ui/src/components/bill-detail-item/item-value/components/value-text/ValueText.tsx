import React, { memo, ReactElement } from "react";
import { useTheme } from "styled-components";
import {
    canValueTextStrikeoff,
    getValueTextFontStyles,
    isBillItemMetaDatatypeIsString,
} from "@core-ui/helpers/BillDetailsHelper";
import { RenderingDetailsMeta } from "@swiggy-private/cart-types";
import { RENDERING_DETAILS_TYPES } from "@core-ui/constants/RenderingDetails";
import { RUPEE_SYMBOL } from "@core-ui/constants/BillDetails";
import {
    ValueWrapper,
    ValueTextBase,
    ValueTextStrikeoff as Strikeoff,
    ValueTextPadded as Padded,
    ValueTextRupee as Rupee,
    ValueTextAddTip as AddTip,
    Negative,
} from "../../../styles";

interface ValueTextProps {
    meta: RenderingDetailsMeta;
    value?: string | number;
    isNegative?: boolean;
    itemKey: string;
}

const ValueText = ({ meta, value, isNegative, itemKey }: ValueTextProps): ReactElement | null => {
    const theme = useTheme();
    const key = itemKey?.toUpperCase?.() ?? "";
    const withRupeePrefix =
        !isBillItemMetaDatatypeIsString({ meta }) ||
        key === RENDERING_DETAILS_TYPES.ITEM_TOTAL ||
        key === RENDERING_DETAILS_TYPES.QUICK_MODE_FEE;
    const isStrikeoff = canValueTextStrikeoff({ meta });
    const isGrandTotal = key === RENDERING_DETAILS_TYPES.GRAND_TOTAL;
    const isAddTip = key === RENDERING_DETAILS_TYPES.ADD_DELIVERY_TIP; //black color for platform fee

    const fontStyles = getValueTextFontStyles({ meta });
    // legacy fallback #02060cbf (75% ink) ≈ text_High_Emphasis — theme-aware now
    if (!fontStyles.color) {
        fontStyles.color = theme.colors[theme.colorMode].text_High_Emphasis;
    }

    let Component: React.ComponentType<{ style?: unknown }> = ValueTextBase;
    if (isStrikeoff) {
        Component = Strikeoff;
    } else if (isNegative) {
        Component = Padded;
    } else if (isGrandTotal) {
        Component = Rupee;
    } else if (isAddTip) {
        Component = AddTip;
    }

    return (
        <ValueWrapper style={fontStyles}>
            <Negative>{isNegative ? "-" : ""}</Negative>
            {/* rupee glyph moved from SCSS ::before to JSX (dark-mode safe) */}
            <Component>{withRupeePrefix ? `${RUPEE_SYMBOL}${value}` : value}</Component>
        </ValueWrapper>
    );
};

export default memo(ValueText);
