// deps
import React, { memo, useCallback, useRef } from "react";

// internal deps
import { ElementObserver } from "@swiggy-private/core-ui";

// styles
import { OfferBadge as OfferBadgeText, OfferContainerWrapper } from "../styles/PurchasePlan.v4.styles";

export interface OfferBadgeProps {
    text: string;
    impressionSuperOfferBadge?: (offerText: string) => void;
    testId?: string;
    isOneTapPlan?: boolean;
}

const OfferBadge: React.FC<OfferBadgeProps> = ({
    text,
    impressionSuperOfferBadge,
    testId,
    isOneTapPlan,
}: OfferBadgeProps) => {
    const isEventCaptured = useRef(false);

    const captureOfferBadgeImpression = useCallback(() => {
        if (isEventCaptured.current) {
            return;
        }
        impressionSuperOfferBadge?.(text);
        isEventCaptured.current = true;
    }, [text, impressionSuperOfferBadge]);

    return (
        <OfferContainerWrapper left={!!isOneTapPlan}>
            <ElementObserver aria-hidden="true" onViewEnter={captureOfferBadgeImpression}>
                {/* typography/color owned by Text variant (dark-mode aware) */}
                <OfferBadgeText
                    asElement="span"
                    variant="V2.overline.neutral.medium"
                    color="text_inverse_Highest_Emphasis"
                    roundedBottom={!!isOneTapPlan}
                    data-testid={testId}
                >
                    {text}
                </OfferBadgeText>
            </ElementObserver>
        </OfferContainerWrapper>
    );
};

export default memo(OfferBadge);
