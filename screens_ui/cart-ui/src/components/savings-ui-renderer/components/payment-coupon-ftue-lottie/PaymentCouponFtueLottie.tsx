import React, { memo } from "react";

import { OverlayLottieData } from "@swiggy-private/cart-types";
import { SAVINGS_LINE_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import {
    FtueLottie,
    FtueLottieContainer,
} from "@cart-ui/components/savings-ui-renderer/components/savings-line-item/SavingsLineItem.style";

export interface PaymentCouponFtueLottieProps {
    data: OverlayLottieData;
}

const PaymentCouponFtueLottie = ({ data }: PaymentCouponFtueLottieProps): React.ReactElement => {
    const { animationData, onComplete } = data;

    return (
        <FtueLottieContainer data-testid={SAVINGS_LINE_ITEM_TEST_IDS.PAYMENT_COUPON_FTUE_CONTAINER}>
            <FtueLottie
                visible
                animationData={animationData}
                loop={false}
                autoplay
                playLottie
                playIfVisible
                // "meet" keeps the artwork's proportions and centres it inside the row's box. The space left over
                // on the wider/taller axis is the overlay's own background colour, so it works as adaptive padding.
                preserveAspect="xMidYMid meet"
                forwardSpeed={1}
                backwardSpeed={1}
                onPlayComplete={onComplete}
                onError={onComplete}
            />
        </FtueLottieContainer>
    );
};

export default memo(PaymentCouponFtueLottie);
