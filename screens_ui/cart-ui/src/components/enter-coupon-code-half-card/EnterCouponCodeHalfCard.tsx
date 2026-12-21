import React, { memo, ReactElement, useCallback, useMemo, useRef } from "react";
import { useKeyboardState, useLockScrollableAncestors } from "@swiggy-private/checkout-core";
import { HalfCard } from "@swiggy-private/dls-web-core/dist/components/HalfCard";
import { TextField } from "@swiggy-private/dls-web-core/dist/components/TextField";
import { TextFieldTypes } from "@swiggy-private/dls-web-core/dist/components/TextField/types";
import { FullWidthButton } from "@swiggy-private/dls-web-core/dist/components/FullWidthButton";
import { Loader } from "@swiggy-private/dls-web-core/dist/components/Loader";

import type { EnterCouponCodeHalfCardProps } from "@cart-ui/interfaces/CouponListing";
import { HalfCardContent, HalfCardTitle, TextFieldContainer, VerifyingContainer, VerifyingText } from "./styles";

function EnterCouponCodeHalfCard({
    root,
    couponCode,
    setCouponCode,
    isVerifying,
    onApply,
    onClose,
    texts,
}: EnterCouponCodeHalfCardProps): ReactElement {
    const isApplyDisabled = !couponCode.trim();
    // only the input content opens the keyboard; the verifying state has no input
    const contentRef = useRef<HTMLDivElement>(null);
    useKeyboardState(contentRef);
    useLockScrollableAncestors(root, true);

    const onChange = useCallback((value: string) => setCouponCode(value.toUpperCase()), [setCouponCode]);

    const onKeyDown = useCallback(
        (ev: React.KeyboardEvent<HTMLInputElement>) => {
            if (ev.key === "Enter" && !isApplyDisabled) {
                onApply();
            }
        },
        [isApplyDisabled, onApply],
    );

    const textFieldDetails = useMemo(
        () => ({
            value: couponCode,
            type: TextFieldTypes.TEXT,
            name: "enter-coupon-code",
            label: texts.inputLabel,
            onChange,
            attrs: { onKeyDown },
        }),
        [couponCode, texts.inputLabel, onChange, onKeyDown],
    );

    return (
        <HalfCard
            isOpen
            root={root}
            onClose={onClose}
            hasCustomPadding
            closeOnOverlayClick={!isVerifying}
            hideCloseIcon={isVerifying}
            variant="v3"
        >
            {isVerifying ? (
                <VerifyingContainer role="status">
                    <Loader size="xxLarge" type="primary" foregroundColor="primary" backgroundColor="primary_Sub" />
                    <VerifyingText variant="V2.heading2.neutral.black" color="text_High_Emphasis">
                        {texts.verifying}
                    </VerifyingText>
                </VerifyingContainer>
            ) : (
                <HalfCardContent ref={contentRef}>
                    <HalfCardTitle variant="V2.heading1.neutral.black" color="text_Highest_Emphasis">
                        {texts.title}
                    </HalfCardTitle>
                    <TextFieldContainer>
                        <TextField textFieldDetails={textFieldDetails} />
                    </TextFieldContainer>
                    <FullWidthButton variant="primary" isDisabled={isApplyDisabled} onClick={onApply}>
                        {texts.apply}
                    </FullWidthButton>
                </HalfCardContent>
            )}
        </HalfCard>
    );
}

export default memo(EnterCouponCodeHalfCard);
