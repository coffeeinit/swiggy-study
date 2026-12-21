import { useCallback, useContext, useEffect, useRef } from "react";

import { isEmpty } from "@swiggy-private/js-utils";

import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { isCartEmpty } from "@cart-client/helpers/Cart";
import {
    getCouponCartCrossSellContent,
    shouldShowCouponCartCrossSellWidget,
} from "@cart-client/helpers/CouponCartCrossSell";
import { isEmptyMROCart, isMROFlow } from "@cart-client/helpers/MROFoodCart";
import {
    clearStoredNextStaleCartRefreshTimestamp,
    getNextStaleCartRefreshTimestamp,
    getStaleCartRefreshDelayMs,
    getStaleCartRefreshTimeoutChunkMs,
    isValidStaleCartRefreshTimestamp,
    persistNextStaleCartRefreshTimestamp,
    toStaleCartRefreshTimestampMs,
} from "@cart-client/helpers/StaleCartRefresh";

/**
 * Stale-cart refresh via setTimeout (coupon cross-sell voucher only):
 * - Runs only when BE sends ads_cart_voucher_cross_sell with offer_id.
 * - Persist `next_stale_cart_refresh_timestamp` (BE Unix seconds → ms) into sessionStorage.
 * - Schedule update-cart when `Date.now()` reaches the stored threshold.
 * - Missing widget, missing/invalid timestamp → no scheduled refresh.
 * - Clear sessionStorage on empty/deleted cart; order-success path also clears via postOrderEventHelper.
 * - After refresh, BE's next response writes the next timestamp (if any).
 */
export const useStaleCartRefresh = (cartResponse: ReviewedCart | MROReviewedCart | null) => {
    const { refreshStaleCart } = useContext(UpdateCartContext);
    const refreshStaleCartRef = useRef(refreshStaleCart);
    refreshStaleCartRef.current = refreshStaleCart;

    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const scheduledTargetMsRef = useRef<number | null>(null);
    const lastFiredTargetMsRef = useRef<number | null>(null);

    const clearScheduledRefresh = useCallback(() => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        scheduledTargetMsRef.current = null;
    }, []);

    const fireStaleCartRefreshForTarget = useCallback((targetMs: number) => {
        if (lastFiredTargetMsRef.current === targetMs) {
            return;
        }

        lastFiredTargetMsRef.current = targetMs;
        clearScheduledRefresh();
        clearStoredNextStaleCartRefreshTimestamp();
        refreshStaleCartRef.current();
    }, [clearScheduledRefresh]);

    const scheduleStaleCartRefresh = useCallback(
        (targetMs: number) => {
            if (lastFiredTargetMsRef.current === targetMs) {
                return;
            }

            if (scheduledTargetMsRef.current === targetMs && timeoutRef.current !== null) {
                return;
            }

            clearScheduledRefresh();
            scheduledTargetMsRef.current = targetMs;

            const armTimer = () => {
                const delay = getStaleCartRefreshDelayMs(targetMs);
                if (delay <= 0) {
                    fireStaleCartRefreshForTarget(targetMs);
                    return;
                }

                const { timeoutDelayMs, shouldRearm } = getStaleCartRefreshTimeoutChunkMs(delay);
                timeoutRef.current = setTimeout(() => {
                    if (shouldRearm) {
                        armTimer();
                        return;
                    }

                    fireStaleCartRefreshForTarget(targetMs);
                }, timeoutDelayMs);
            };

            armTimer();
        },
        [clearScheduledRefresh, fireStaleCartRefreshForTarget],
    );

    useEffect(() => {
        // Null/missing cartResponse is a loading gap — do not clear a stored deadline or timer.
        if (isEmpty(cartResponse) || isEmpty(cartResponse.data)) {
            return;
        }

        // MRO items live on child_carts — parent cart_menu_items is often empty.
        const cartData = cartResponse.data;
        if (isEmpty(cartData)) {
            return;
        }
        const hasMroChildCarts = "child_carts" in cartData && (cartData.child_carts?.length ?? 0) > 0;
        const isEmptyCart =
            isMROFlow() || hasMroChildCarts
                ? isEmptyMROCart(cartData)
                : isCartEmpty(cartData);
        if (isEmptyCart) {
            clearScheduledRefresh();
            lastFiredTargetMsRef.current = null;
            clearStoredNextStaleCartRefreshTimestamp();
            return;
        }

        if (!shouldShowCouponCartCrossSellWidget(getCouponCartCrossSellContent(cartData))) {
            clearScheduledRefresh();
            lastFiredTargetMsRef.current = null;
            clearStoredNextStaleCartRefreshTimestamp();
            return;
        }

        persistNextStaleCartRefreshTimestamp(cartResponse);

        const latest = getNextStaleCartRefreshTimestamp(cartResponse);
        if (!isValidStaleCartRefreshTimestamp(latest)) {
            clearScheduledRefresh();
            return;
        }

        scheduleStaleCartRefresh(toStaleCartRefreshTimestampMs(latest));
    }, [cartResponse, scheduleStaleCartRefresh, clearScheduledRefresh]);

    // Mount/unmount only — do not tie cleanup to cartResponse changes (preserves timer during loading gaps).
    useEffect(() => {
        return () => clearScheduledRefresh();
        // clearScheduledRefresh is stable; exhaustive-deps intentionally omitted.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
};
