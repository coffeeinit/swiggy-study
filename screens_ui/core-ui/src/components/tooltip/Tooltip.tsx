//deps
import React, { memo, useCallback } from "react";

//styles
import { TooltipCloseIcon, Container, TooltipArrowVertical, TooltipArrowHorizontal } from "./styles/Tooltip.style";

// hooks
import { useEffectOnce } from "@core-ui/hooks/UseEffectOnce";

export interface TooltipProps {
    children: React.ReactNode;
    onClickClose: VoidFunction;
    className?: string;
    dataTestId?: string;
    closeIconDataTestId?: string;
    bottomArrowPosition?: TooltipArrowHorizontal;
    bottomArrowOffsetLeft?: number;
    widthPx?: number;
    arrowVertical?: TooltipArrowVertical;
    animateIn?: boolean;
    /** Fires once when the tooltip is mounted (e.g. callout impression analytics). */
    onImpression?: VoidFunction;
}

const CLOSE_ICON_COLOR = "#FFFFFF";
const CLOSE_ICON_OPACITY = "1";

function Tooltip({
    children,
    onClickClose,
    className,
    dataTestId,
    closeIconDataTestId,
    bottomArrowPosition = "left",
    arrowVertical = "bottom",
    bottomArrowOffsetLeft,
    widthPx,
    animateIn = false,
    onImpression,
}: TooltipProps) {
    useEffectOnce(() => {
        onImpression?.();
    });

    const handleCloseClick = useCallback(
        (e: React.MouseEvent<Element>) => {
            e.stopPropagation();
            onClickClose();
        },
        [onClickClose],
    );

    const handleContainerClick = useCallback((e: React.MouseEvent<Element>) => {
        e.stopPropagation();
    }, []);

    return (
        <Container
            onClick={handleContainerClick}
            className={className}
            data-testid={dataTestId}
            $arrowVertical={arrowVertical}
            $arrowHorizontal={bottomArrowPosition}
            $bottomArrowOffsetLeft={bottomArrowOffsetLeft}
            $widthPx={widthPx}
            $animateIn={animateIn}
        >
            {children}
            <TooltipCloseIcon
                onClick={handleCloseClick}
                stroke={CLOSE_ICON_COLOR}
                opacity={CLOSE_ICON_OPACITY}
                dataTestId={closeIconDataTestId}
            />
        </Container>
    );
}

export default memo(Tooltip);
