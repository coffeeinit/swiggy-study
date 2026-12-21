import React, { memo } from "react";
import { isEmpty } from "@swiggy-private/js-utils";
import { CalloutContainer, CalloutBubble, CalloutMessage } from "./styles";
import { DELIVERY_SECTION_CALLOUT_VARIANT } from "./constants";
import { isCartV3Flow } from "@swiggy-private/checkout-core";

interface DeliverySectionCalloutProps {
    message?: string;
    variant?: DELIVERY_SECTION_CALLOUT_VARIANT;
}

function DeliverySectionCallout({
    message,
    variant = DELIVERY_SECTION_CALLOUT_VARIANT.BOTTOM_PADDING,
}: DeliverySectionCalloutProps) {
    const isCartV3 = isCartV3Flow();
    if (isEmpty(message)) {
        return null;
    }

    return (
        <CalloutContainer variant={variant}>
            <CalloutBubble isCartV3={isCartV3}>
                <CalloutMessage variant={isCartV3 ? "V2.overline.neutral.medium" : "V2.body3.neutral.medium"}>
                    {message}
                </CalloutMessage>
            </CalloutBubble>
        </CalloutContainer>
    );
}

export default memo(DeliverySectionCallout);
