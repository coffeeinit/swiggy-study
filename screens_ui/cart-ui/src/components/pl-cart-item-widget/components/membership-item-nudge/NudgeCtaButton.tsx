import React, { memo } from "react";

// components
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { CtaButton } from "./styles";
import { NudgeCtaButtonProps } from "./type";

const NudgeCtaButton = ({ cta, onCtaClick }: NudgeCtaButtonProps) => {
    const planAction = cta?.action;

    if (isEmpty(cta?.text) || !planAction) {
        return null;
    }

    return (
        <CtaButton
            type="button"
            style={cta?.properties?.style}
            onClick={() => onCtaClick(planAction)}
            data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.CTA}
        >
            <Text
                variant={cta?.properties?.dls?.textVariant || "V2.body3.neutral.bold"}
                color={cta?.properties?.dls?.textColor || "text_High_Emphasis"}
            >
                {cta?.text}
            </Text>
        </CtaButton>
    );
};

export default memo(NudgeCtaButton);
