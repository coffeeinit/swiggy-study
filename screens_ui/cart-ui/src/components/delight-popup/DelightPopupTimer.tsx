// deps
import React, { useCallback } from "react";

// internal-deps
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

// styles
import { TimeContainer, TimerClip, TimerSpacer } from "./styles";

export interface DelightPopupTimerProps {
    onAnimationEnd: VoidFunction;
    ctaColor?: keyof IColors;
    isClipped?: boolean;
}

const DelightPopupTimer: React.FC<DelightPopupTimerProps> = ({ onAnimationEnd, ctaColor, isClipped }) => {
    const renderTimer = useCallback(
        () => <TimeContainer onAnimationEnd={onAnimationEnd} ctaColor={ctaColor} />,
        [onAnimationEnd, ctaColor],
    );

    if (isClipped) {
        return (
            <>
                <TimerSpacer />
                <TimerClip>{renderTimer()}</TimerClip>
            </>
        );
    }

    return renderTimer();
};

export default React.memo(DelightPopupTimer);
