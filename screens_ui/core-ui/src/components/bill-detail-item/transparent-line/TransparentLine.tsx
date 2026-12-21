import React, { memo, ReactElement } from "react";
import { TransparentLine as TransparentLineStyled } from "../styles";

const TransparentLine = (): ReactElement => {
    return <TransparentLineStyled />;
};

export default memo(TransparentLine);
