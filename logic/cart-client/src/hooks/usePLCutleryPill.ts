import { useCallback, useEffect, useRef } from "react";

// hooks
import { useCutleryOptInOut } from "@cart-client/hooks/useCutleryOptInOut";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// types
import { PLCartItemFooterAddCutlery } from "@swiggy-private/cart-types";

interface UsePLCutleryPillProps {
    cutleryFooterNode?: PLCartItemFooterAddCutlery;
    restaurantId?: string | number;
}

export const usePLCutleryPill = ({ cutleryFooterNode, restaurantId }: UsePLCutleryPillProps) => {
    const cutleryRef = useRef<HTMLDivElement>(null);
    const nudgeRef = useRef<HTMLDivElement>(null);

    const {
        showCutleryTile,
        isCutleryOpted,
        toggleCutlery,
        isFtueForCutlery = false,
        nudgeClosed,
        handleNudgeClosed,
    } = useCutleryOptInOut({
        restaurantId,
        plCutleryState: {
            isVisible: !isEmpty(cutleryFooterNode),
            isSelected: Boolean(cutleryFooterNode?.is_selected),
        },
    });

    const handleShowNudge = useCallback(() => {
        handleNudgeClosed(false);
    }, [handleNudgeClosed]);

    useEffect(() => {
        handleNudgeClosed(isFtueForCutlery);
    }, [isFtueForCutlery, handleNudgeClosed]);

    return { showCutleryTile, isCutleryOpted, toggleCutlery, nudgeClosed, handleShowNudge, cutleryRef, nudgeRef };
};
