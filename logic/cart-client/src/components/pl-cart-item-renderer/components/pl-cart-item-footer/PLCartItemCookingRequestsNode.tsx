import React, { memo } from "react";

// components
import { RxSpecialInstructions } from "@cart-client/components/rx-special-instructions";

// hooks
import { useRxInstruction } from "@cart-client/hooks/useRxInstructions";

interface PLCartItemCookingRequestsNodeProps {
    text?: string;
    placeholder?: string;
    specialInstruction: string;
    isIrctcCartSession: boolean;
    rxInstructionProps: ReturnType<typeof useRxInstruction>;
    onFocus: () => void;
    onBlur: () => void;
    onClick: (element: HTMLElement) => void;
    isCartV3?: boolean;
}

const PLCartItemCookingRequestsNode = ({
    text,
    placeholder,
    specialInstruction,
    isIrctcCartSession,
    rxInstructionProps,
    onFocus,
    onBlur,
    onClick,
    isCartV3,
}: PLCartItemCookingRequestsNodeProps) => {
    if (isIrctcCartSession) {
        return null;
    }

    return (
        <RxSpecialInstructions
            specialInstruction={specialInstruction}
            placeholder={placeholder}
            title={text}
            {...rxInstructionProps}
            onCookingInstructionsFocus={onFocus}
            onCookingInstructionsBlur={onBlur}
            onCookingInstructionsClick={onClick}
            isCartV3={isCartV3}
        />
    );
};

export default memo(PLCartItemCookingRequestsNode);
