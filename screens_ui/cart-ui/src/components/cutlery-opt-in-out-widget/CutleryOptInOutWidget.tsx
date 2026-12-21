// internal
import React from "react";

//dep
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Checkbox, CHECKBOX_ACCENT } from "@swiggy-private/core-ui";
import { CUTLERY_WIDGET_DATA_TEST_ID } from "@swiggy-private/cart-test-ids";

// styles
import { CutleryOptInOut, CutleryLabel } from "./styles";

// constants
import { SEND_CUTLERY_TEXT } from "./constants";

export interface CutleryOptInOutWidgetProps {
    checked: boolean;
    onCutleryOptChange: VoidFunction;
    cutleryRef: React.RefObject<HTMLDivElement>;
    title?: string;
    isCartV3?: boolean;
}

const CutleryOptInOutWidget: React.FC<CutleryOptInOutWidgetProps> = ({
    checked = false,
    onCutleryOptChange,
    cutleryRef,
    title,
    isCartV3,
}) => {
    const CHECKBOX_NAME = "cutlery-opt-in-out";
    const labelText = title ?? SEND_CUTLERY_TEXT;

    return (
        <CutleryOptInOut
            ref={cutleryRef}
            data-testid={CUTLERY_WIDGET_DATA_TEST_ID.CONTAINER}
            onClick={onCutleryOptChange}
            tabIndex={0}
            role="button"
        >
            <Checkbox
                checked={checked}
                name="cutlery-opt-in-out"
                accent={CHECKBOX_ACCENT.SWIGGY_ORANGE}
                isLightBorder
                attrs={{ id: CHECKBOX_NAME }}
                isCartV3={isCartV3}
            />
            <CutleryLabel htmlFor={CHECKBOX_NAME}>
                <Text
                    as="span"
                    variant={isCartV3 ? "V2.overline.neutral.medium" : "V2.body2.neutral.regular"}
                    color={isCartV3 ? "text_High_Emphasis" : "text_Med_Emphasis"}
                >
                    {labelText}
                </Text>
            </CutleryLabel>
        </CutleryOptInOut>
    );
};

export default React.memo(CutleryOptInOutWidget);
