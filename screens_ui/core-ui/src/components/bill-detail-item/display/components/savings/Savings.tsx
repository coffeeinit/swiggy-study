import { RENDERING_DETAILS_TYPES } from "@core-ui/constants/RenderingDetails";
import React, { memo, ReactElement } from "react";

import { DISCOUNT_TYPES, TEXTS, RUPEE_SYMBOL } from "@core-ui/constants/BillDetails";
import { RowSavings, Rupee } from "../../../styles";

interface SavingsProps {
    key: string;
    totalSavings: number;
    discountType: string;
}

const Savings = ({ totalSavings, discountType, key }: SavingsProps): ReactElement | null => {
    if (key !== RENDERING_DETAILS_TYPES.GRAND_TOTAL || !totalSavings) return null;

    return (
        <RowSavings $isSuper={discountType === DISCOUNT_TYPES.SUPER}>
            {TEXTS.YOU_SAVE} <Rupee>{`${RUPEE_SYMBOL}${totalSavings}`}</Rupee>
        </RowSavings>
    );
};

export default memo(Savings);
