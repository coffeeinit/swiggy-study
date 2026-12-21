// deps
import React, { memo, useCallback, useMemo } from "react";

// components
import { ToggleSwitch } from "@swiggy-private/core-ui";
import { BillText } from "@cart-ui/components/pl-bill-primitives";

// types
import { PLIncognitoDetails } from "@swiggy-private/cart-types";
import { PL_INCOGNITO_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";

// styles
import { Container, Divider, TextColumn, ToggleWrapper, Wrapper } from "./styles";

export interface PLIncognitoWidgetProps {
    details?: PLIncognitoDetails;
    isEnabled: boolean;
    onToggle: (isEnabled: boolean) => void;
    isDisabled?: boolean;
}

const PLIncognitoWidget = ({ details, isEnabled, onToggle, isDisabled = false }: PLIncognitoWidgetProps) => {
    const accessibilityLabel = useMemo(
        () =>
            details?.title
                .map((item) => item.text)
                .filter(Boolean)
                .join(", "),
        [details?.title],
    );

    const handleToggle = useCallback(() => {
        if (isDisabled) {
            return;
        }
        onToggle(!isEnabled);
    }, [isDisabled, isEnabled, onToggle]);

    return (
        <Wrapper>
            <Container
                data-testid={PL_INCOGNITO_WIDGET_TEST_IDS.CONTAINER}
                role="switch"
                aria-checked={isEnabled}
                aria-disabled={isDisabled}
                aria-label={accessibilityLabel}
                tabIndex={isDisabled ? -1 : 0}
            >
                <TextColumn data-testid={PL_INCOGNITO_WIDGET_TEST_IDS.TEXT_COLUMN}>
                    {details?.title?.map((item, index) => (
                        <BillText key={`${item.text}-${index}`} item={item} />
                    ))}
                </TextColumn>
                <ToggleWrapper onClick={handleToggle}>
                    <ToggleSwitch
                        selected={isEnabled}
                        isDisabled={isDisabled}
                        backgroundColor="background_Tertiary"
                        data-testid={PL_INCOGNITO_WIDGET_TEST_IDS.TOGGLE}
                    />
                </ToggleWrapper>
            </Container>
            <Divider />
        </Wrapper>
    );
};

export default memo(PLIncognitoWidget);
