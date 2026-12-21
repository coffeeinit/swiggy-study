import React, { memo, ReactNode } from "react";

import { SAVINGS_PILL_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { isEmpty } from "@swiggy-private/js-utils";

import {
    IconWrapper,
    LottieSlot,
    SAVINGS_PILL_ICON_SIZE,
    SavingMessage,
    WidgetCard,
    WidgetIcon,
} from "./styles";

export type SavingsPillWidgetVariant = "lottie" | "static";

export interface SavingsPillWidgetProps {
    variant: SavingsPillWidgetVariant;
    icon?: string;
    savingMessage?: string;
    lottieSlot?: ReactNode;
    shimmerMessage?: boolean;
    onMessageShimmerEnd?: (event: React.AnimationEvent<HTMLElement>) => void;
}

const SavingsPillWidget = ({
    variant,
    icon,
    savingMessage,
    lottieSlot,
    shimmerMessage = false,
    onMessageShimmerEnd,
}: SavingsPillWidgetProps) => {
    if (variant === "lottie") {
        return (
            <LottieSlot data-testid={SAVINGS_PILL_WIDGET_TEST_IDS.CONTAINER}>
                {!isEmpty(lottieSlot) ? (
                    <div data-testid={SAVINGS_PILL_WIDGET_TEST_IDS.LOTTIE_ANIMATION}>{lottieSlot}</div>
                ) : null}
            </LottieSlot>
        );
    }

    if (variant !== "static" || (isEmpty(savingMessage) && isEmpty(icon))) {
        return null;
    }

    return (
        <WidgetCard data-testid={SAVINGS_PILL_WIDGET_TEST_IDS.CONTAINER}>
            {!isEmpty(icon) ? (
                <IconWrapper data-testid={SAVINGS_PILL_WIDGET_TEST_IDS.ICON}>
                    <WidgetIcon
                        cloudinaryId={icon}
                        alt=""
                        width={SAVINGS_PILL_ICON_SIZE}
                        height={SAVINGS_PILL_ICON_SIZE}
                        customBackground={{ light: "", dark: "" }}
                    />
                </IconWrapper>
            ) : null}
            {!isEmpty(savingMessage) ? (
                <SavingMessage
                    $shimmer={shimmerMessage}
                    variant="V2.body2.neutral.medium"
                    color="text_High_Emphasis"
                    data-testid={SAVINGS_PILL_WIDGET_TEST_IDS.MESSAGE}
                    onAnimationEnd={onMessageShimmerEnd}
                >
                    {savingMessage}
                </SavingMessage>
            ) : null}
        </WidgetCard>
    );
};

export default memo(SavingsPillWidget);
