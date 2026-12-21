import { useCallback, useContext, useEffect, useState } from "react";
import { CouponCardImpressionPayload } from "@swiggy-private/core-types";

import { CouponListingContext } from "@cart-client/contexts/CouponListingContext";

interface UseEnterCouponCodeParams {
    couponCode: string;
    setCouponCode: (value: string) => void;
    applyCouponHandler: (payload: CouponCardImpressionPayload) => void;
    isLinkingInProgress: boolean;
}

export function useEnterCouponCode({
    couponCode,
    setCouponCode,
    applyCouponHandler,
    isLinkingInProgress,
}: UseEnterCouponCodeParams) {
    const { isApplyingCoupon, errorMessage, clearErrorMessage } = useContext(CouponListingContext);
    const [isOpen, setIsOpen] = useState(false);

    const hasApplyError = !isApplyingCoupon && Boolean(errorMessage.trim());
    // Enter-code half card only supports type + verify; rejections hand off to ApplyingCouponBottomSheet (next-best when BE sends one).
    const shouldHandOver = isOpen && (isLinkingInProgress || hasApplyError);

    useEffect(() => {
        if (shouldHandOver) {
            setIsOpen(false);
        }
    }, [shouldHandOver]);

    const open = useCallback(() => {
        clearErrorMessage();
        setCouponCode("");
        setIsOpen(true);
    }, [clearErrorMessage, setCouponCode]);

    const close = useCallback(() => {
        setIsOpen(false);
        clearErrorMessage();
    }, [clearErrorMessage]);

    const onCodeChange = useCallback((value: string) => setCouponCode(value), [setCouponCode]);

    const apply = useCallback(() => {
        if (couponCode.trim() && !isApplyingCoupon) {
            applyCouponHandler({ couponCode });
        }
    }, [couponCode, isApplyingCoupon, applyCouponHandler]);

    return {
        isOpen: isOpen && !shouldHandOver,
        open,
        halfCardProps: {
            couponCode,
            setCouponCode: onCodeChange,
            isVerifying: isApplyingCoupon,
            onApply: apply,
            onClose: close,
        },
    };
}
