import { useCallback, useContext, useMemo } from "react";

// hooks
import { useRxInstruction } from "@cart-client/hooks/useRxInstructions";

// contexts
import { CookingInstructionsFocusContext } from "@cart-client/contexts/CookingInstructionsFocusContext";

// constants
import { WRITE_INSTRUCTIONS_FOR_REST } from "@cart-client/components/cart-renderer/constants";

// types
import { PLCartItemFooterCookingRequests } from "@swiggy-private/cart-types";

interface UsePLCookingRequestsPillProps {
    cookingFooterNode?: PLCartItemFooterCookingRequests;
    specialInstruction: string;
    isCroutonVisible: boolean;
    isBulkOrderFn: boolean;
    restaurantId?: string | number;
}

export const usePLCookingRequestsPill = ({
    cookingFooterNode,
    specialInstruction,
    isCroutonVisible,
    isBulkOrderFn,
    restaurantId,
}: UsePLCookingRequestsPillProps) => {
    const { setCookingInstructionsFocused, scrollCookingInstructionsOnClick } = useContext(
        CookingInstructionsFocusContext,
    );
    const rxInstructionProps = useRxInstruction(isCroutonVisible, specialInstruction, restaurantId);

    const cookingPlaceholder = useMemo(() => {
        if (isBulkOrderFn) {
            return WRITE_INSTRUCTIONS_FOR_REST;
        }
        return cookingFooterNode?.input_placeholder;
    }, [isBulkOrderFn, cookingFooterNode?.input_placeholder]);

    const handleCookingFocus = useCallback(() => setCookingInstructionsFocused(true), [setCookingInstructionsFocused]);
    const handleCookingBlur = useCallback(() => setCookingInstructionsFocused(false), [setCookingInstructionsFocused]);

    return {
        rxInstructionProps,
        cookingPlaceholder,
        hasCookingInstruction: !!rxInstructionProps.note,
        handleCookingFocus,
        handleCookingBlur,
        scrollCookingInstructionsOnClick,
    };
};
