import { isEmpty } from "@core-ui/helpers/Utils";
import React, { memo, ReactElement, useMemo } from "react";
import { canIntermediateTextStrikeoff, getIntermediateTextFontStyles } from "@core-ui/helpers/BillDetailsHelper";
import { RenderingDetailsMeta } from "@swiggy-private/cart-types";
import { RUPEE_SYMBOL } from "@core-ui/constants/BillDetails";
import {
    IntermediateTextBase as Base,
    IntermediateTextStrikeoff as Strikeoff,
    IntermediateTextStrikeoffNested as StrikeoffNested,
} from "../../../styles";

interface IntermediateTextProps {
    intermediateText?: string;
    meta: RenderingDetailsMeta;
    withRupeePrefix?: boolean;
    isNested?: boolean;
}

const IntermediateText = ({
    intermediateText,
    meta,
    withRupeePrefix,
    isNested,
}: IntermediateTextProps): ReactElement | null => {
    const Component = useMemo(() => {
        if (!canIntermediateTextStrikeoff({ meta })) {
            return Base;
        }

        if (isNested) {
            return StrikeoffNested;
        }
        return Strikeoff;
    }, [isNested, meta]);

    if (isEmpty(intermediateText)) {
        return null;
    }

    const fontStyles = getIntermediateTextFontStyles({ meta });

    return (
        <Component as="div" style={fontStyles}>
            {/* rupee glyph moved from SCSS ::before to JSX (dark-mode safe) */}
            {withRupeePrefix ? RUPEE_SYMBOL : ""}
            {intermediateText}
        </Component>
    );
};

export default memo(IntermediateText);
