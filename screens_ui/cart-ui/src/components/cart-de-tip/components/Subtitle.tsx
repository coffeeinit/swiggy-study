import React, { memo, ReactElement } from "react";
import { AriaHidden } from "@swiggy-private/core-ui";

import styles from "../styles/CartDeTip.scss";
import { StyledText } from "./styles";

interface SubtitleProps {
    message: string;
    isCartV3?: boolean;
}

const Subtitle = ({ message, isCartV3 }: SubtitleProps): ReactElement => {
    if (isCartV3) {
        return (
            <AriaHidden as="div">
                <StyledText variant="V2.body3.neutral.regular" color="text_High_Emphasis">
                    {message}
                </StyledText>
            </AriaHidden>
        );
    }
    return (
        <AriaHidden as="div" className={styles.subtitle}>
            {message}
        </AriaHidden>
    );
};

export default memo(Subtitle);
