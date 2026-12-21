import { useEffect, useState } from "react";

import { getOneTapBlockedCouponCodes, subscribeToOneTapBlocklist } from "@cart-client/helpers/PaymentCouponOneTap";

/** Payment coupon codes blocked from 1-tap this session. Re-renders when a code is added. */
export const usePaymentCouponOneTapBlocklist = (): string[] => {
    const [blockedCouponCodes, setBlockedCouponCodes] = useState<string[]>(getOneTapBlockedCouponCodes);

    useEffect(() => subscribeToOneTapBlocklist(() => setBlockedCouponCodes(getOneTapBlockedCouponCodes())), []);

    return blockedCouponCodes;
};
