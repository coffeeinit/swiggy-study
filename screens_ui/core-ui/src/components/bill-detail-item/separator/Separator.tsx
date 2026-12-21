import React, { memo, ReactElement } from "react";
import { Separator as SeparatorBase } from "../styles";

interface SeparatorProps {
    isInTooltip?: boolean;
}

const Separator = ({ isInTooltip = false }: SeparatorProps): ReactElement => {
    return <SeparatorBase $inTooltip={isInTooltip} />;
};

export default memo(Separator);
