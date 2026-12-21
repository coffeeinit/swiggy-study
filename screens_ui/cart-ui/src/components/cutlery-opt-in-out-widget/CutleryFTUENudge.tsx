// deps
import React from "react";
// dls comp
import { default as CloseIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/clearFilled/16";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import { useIsomorphicLayoutEffect } from "@swiggy-private/core-ui";

import { CUTLERY_WIDGET_DATA_TEST_ID } from "@swiggy-private/cart-test-ids";

// constants
import { NUDGE_CUTLERY_TEXT, TOOLTIP_ARROW_HEIGHT, TOOLTIP_CROSS_ICON_COLOR } from "./constants";

// style
import { FTUENudge } from "./styles";

interface CutleryFTUENudgeProps {
    showNudge: boolean;
    checked: boolean;
    handleShowNudge: () => void;
    nudgeRef: React.RefObject<HTMLDivElement>;
    cutleryRef: React.RefObject<HTMLDivElement>;
}

const parsePx = (value: string): number => {
    const parsed = Number.parseFloat(value);
    return Number.isNaN(parsed) ? 0 : parsed;
};

const findScrollParent = (node: HTMLElement, boundary: HTMLElement): HTMLElement | null => {
    let current = node.parentElement;

    while (current && current !== boundary) {
        const { overflowX } = window.getComputedStyle(current);
        if (overflowX === "auto" || overflowX === "scroll") {
            return current;
        }
        current = current.parentElement;
    }

    return null;
};

const positionTooltipOnCutlery = (nudge: HTMLDivElement, anchor: HTMLDivElement, arrowCenterFromRight: number) => {
    const parent = nudge.offsetParent instanceof HTMLElement ? nudge.offsetParent : null;
    if (!parent) {
        return;
    }

    const chipRect = anchor.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    const chipCenter = chipRect.left + chipRect.width / 2 - parentRect.left;
    const desiredRight = parentRect.width - chipCenter - arrowCenterFromRight;
    const maxRight = Math.max(0, parentRect.width - nudge.offsetWidth);
    const right = Math.min(Math.max(0, desiredRight), maxRight);

    nudge.style.right = `${right}px`;
    nudge.style.left = "auto";
};

const CutleryFTUENudge: React.FC<CutleryFTUENudgeProps> = ({
    showNudge,
    checked,
    handleShowNudge,
    nudgeRef,
    cutleryRef,
}) => {
    const theme = useTheme();
    const arrowCenterFromRight = parsePx(theme.spacing.small) + TOOLTIP_ARROW_HEIGHT * 2;

    useIsomorphicLayoutEffect(() => {
        const nudge = nudgeRef.current;
        const anchor = cutleryRef.current;
        if (!showNudge || checked || !nudge || !anchor) {
            return;
        }

        const updatePosition = () => {
            positionTooltipOnCutlery(nudge, anchor, arrowCenterFromRight);
        };

        updatePosition();

        const parent = nudge.offsetParent instanceof HTMLElement ? nudge.offsetParent : null;
        const scrollParent = parent ? findScrollParent(anchor, parent) : null;

        window.addEventListener("resize", updatePosition);
        scrollParent?.addEventListener("scroll", updatePosition);

        return () => {
            window.removeEventListener("resize", updatePosition);
            scrollParent?.removeEventListener("scroll", updatePosition);
        };
    }, [arrowCenterFromRight, checked, cutleryRef, nudgeRef, showNudge]);

    return (
        <>
            {showNudge && !checked && (
                <FTUENudge ref={nudgeRef} data-testid={CUTLERY_WIDGET_DATA_TEST_ID.NUDGE}>
                    <Text variant="V2.body3.neutral.bold" color="text_inverse_Highest_Emphasis">
                        {NUDGE_CUTLERY_TEXT}
                    </Text>
                    <GenericIcon
                        onClick={handleShowNudge}
                        Icon={CloseIcon}
                        strokeColor="background_Primary"
                        customFillColor={{
                            light: TOOLTIP_CROSS_ICON_COLOR,
                            dark: TOOLTIP_CROSS_ICON_COLOR,
                        }}
                    />
                </FTUENudge>
            )}
        </>
    );
};

export default CutleryFTUENudge;
