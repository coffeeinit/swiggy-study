import React, { memo } from "react";

import { isEmpty } from "@swiggy-private/js-utils";
import { MRORxCardHeader } from "@swiggy-private/cart-ui";

import { MroRxCardHeaderProps } from "@cart-client/helpers/buildMroRxCardHeaderProps";

export interface PLCartItemSectionHeaderProps {
    mroRxCardHeaderProps?: MroRxCardHeaderProps;
}

const PLCartItemSectionHeader = ({ mroRxCardHeaderProps }: PLCartItemSectionHeaderProps) => {
    if (isEmpty(mroRxCardHeaderProps)) {
        return null;
    }

    return <MRORxCardHeader {...mroRxCardHeaderProps} />;
};

export default memo(PLCartItemSectionHeader);
