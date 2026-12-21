// deps
import { useCallback, useContext, useMemo } from "react";

// internal-deps
import { RenderingDetails, SavingsCornerFooterStripData } from "@swiggy-private/cart-types";
import { VALID_RENDERING_DETAILS_TYPE } from "@swiggy-private/cart-ui";
import { AnalyticsContext } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";

// analytics
import { impressionGeneralCashUsed } from "@cart-client/analytics/events";

// helpers
import { getCartId } from "@cart-client/helpers/Cart";
import { filterRenderingDetails } from "@cart-client/helpers/CartRendering";
import { interpolateCashbackPercentageInFoodCashEarnStrip } from "@cart-client/helpers/SavingsCorner";

export interface IProps {
    renderingDetails: RenderingDetails[];
}

export interface UseFoodCashEarnStripReturnType {
    getFoodCashEarnStrip: () => SavingsCornerFooterStripData | undefined;
}

export const useFoodCashEarnStrip = ({ renderingDetails }: IProps): UseFoodCashEarnStripReturnType => {
    const { cartState } = useContext(CartContext);
    const { reviewedCart: cartResponse } = cartState;
    const cartId = cartResponse ? getCartId(cartResponse) : "";
    const { impressionEvent } = useContext(AnalyticsContext);

    const foodCashEarnRenderingDetails = useMemo(
        () =>
            filterRenderingDetails(renderingDetails, [
                VALID_RENDERING_DETAILS_TYPE.FOOD_CASH_EARN,
                VALID_RENDERING_DETAILS_TYPE.DINE_CASH_EARN,
            ])[0],
        [renderingDetails],
    );

    const getFoodCashEarnStrip = useCallback((): SavingsCornerFooterStripData | undefined => {
        if (isEmpty(foodCashEarnRenderingDetails?.display_text)) {
            return;
        }

        const meta = foodCashEarnRenderingDetails.meta;
        const text = interpolateCashbackPercentageInFoodCashEarnStrip(
            foodCashEarnRenderingDetails.display_text,
            meta?.cashbackPercentage,
        );
        const textVariant = meta?.savingsCornerTextVariant;
        const textColor = meta?.savingsCornerTextColor;
        const shimmerConfig = meta?.shimmerConfig;

        return {
            text,
            backgroundColor: meta?.savingsCornerBackgroundColor,
            ...(!isEmpty(textVariant) && { textVariant: textVariant as SavingsCornerFooterStripData["textVariant"] }),
            ...(!isEmpty(textColor) && { textColor: textColor as SavingsCornerFooterStripData["textColor"] }),
            ...(shimmerConfig?.showShimmer === true && { showShimmer: true }),
            ...(!isEmpty(shimmerConfig?.shimmerStripColor) && {
                shimmerStripColor: shimmerConfig?.shimmerStripColor,
            }),
            // Only strips sourced from a FOOD_CASH_EARN / DINE_CASH_EARN rendering detail carry this impression.
            onLoad: () => impressionGeneralCashUsed(impressionEvent, cartId, text),
        };
    }, [foodCashEarnRenderingDetails, impressionEvent, cartId]);

    return { getFoodCashEarnStrip };
};
