import { useContext } from "react";

import { CartContext } from "@cart-client/contexts/CartContext";
import { isPORV2Flow } from "@cart-client/helpers/Cart";
import { getApplyPaymentCouponWidgetData } from "@cart-client/helpers/Coupon";
import { useCartRendererXP } from "@cart-client/hooks/useCartRendererXP";
import { usePaymentCouponFtue } from "@cart-client/hooks/usePaymentCouponFtue";

const PREFETCH_OPTIONS = { recordView: false };

export const usePrefetchPaymentCouponFtueLottie = (): void => {
    const { cartState } = useContext(CartContext);
    const { reviewedCart: cartResponse } = cartState;
    const { porFlowXP } = useCartRendererXP(cartResponse);
    const paymentCoupon = getApplyPaymentCouponWidgetData(cartResponse);

    usePaymentCouponFtue(paymentCoupon, isPORV2Flow(porFlowXP), PREFETCH_OPTIONS);
};
