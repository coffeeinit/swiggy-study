// deps
import { useCallback, useContext, useMemo } from "react";

// internal-deps
import {
    BOOLEAN_AS_STRING,
    OPTIN_ACTIONS,
    RenderingDetails,
    SavingsLineItemButtonType,
    SavingsLineItemData,
    SavingsRightSectionType,
} from "@swiggy-private/cart-types";
import { VALID_RENDERING_DETAILS_TYPE } from "@swiggy-private/cart-ui";
import { AnalyticsContext } from "@swiggy-private/checkout-core";
import { isEmpty } from "@swiggy-private/js-utils";

// constants
import { APPLY_COUPON_TEXTS, FREE_CASH_OPT_IN_TEXTS } from "@cart-client/constants/Coupon";
import { CART_V2_APPLY_COUPON_ICON } from "@cart-client/constants/index";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";

// helpers
import { getSavingsCornerClickStreamData } from "@cart-client/helpers/SavingsCorner";
import {
    impressionSavingsCornerLineItem,
    clickFreeCashApply,
    clickFreeCashRemove,
} from "@cart-client/analytics/events/SavingsCorner";
import { getCartId } from "@cart-client/helpers/Cart";
import { buildFreeCashOptInPayload } from "@cart-client/helpers/FreeCash";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";

// types and interfaces
export interface UseFreeCashOptInSavingsReturnType {
    freeCashOptInLineItems: SavingsLineItemData[];
}

export interface IProps {
    freeCashOptInRenderingDetails: RenderingDetails[];
}

export const useFreeCashOptInSavings = ({
    freeCashOptInRenderingDetails,
}: IProps): UseFreeCashOptInSavingsReturnType => {
    const {
        cartState: { reviewedCart: cartResponse, localCart },
    } = useContext(CartContext);
    const { impressionEvent, clickEvent } = useContext(AnalyticsContext);
    const { doUpdateCart } = useContext(UpdateCartContext);

    const cartId = !isEmpty(cartResponse) ? getCartId(cartResponse) : "";

    const { data } = useContext(CartFlowContext);
    const isMROCart = isMROFlow(data?.cartSource);
    const originalCartId = cartResponse?.data?.originalCartId;
    // MRO sends the parent, original and cart id (the cart id is the parent cart id), a regular cart sends only its cart id
    const cartIds = useMemo(
        () => (isMROCart ? { cartId, originalCartId, parentCartId: cartId } : { cartId }),
        [isMROCart, cartId, originalCartId],
    );

    // Both the apply and the applied row fire the savings corner impression, headerString is the row's own title
    const onRowLoad = useCallback(
        (title?: string, offerId?: string, ctaText?: string): void => {
            impressionSavingsCornerLineItem(impressionEvent, cartId, {
                ...getSavingsCornerClickStreamData(title),
                offerId,
                CTA: ctaText,
            });
        },
        [cartId, impressionEvent],
    );

    // Loader, double tap and failure handling come from doUpdateCart
    const onApply = useCallback(
        async (offerId?: string, ctaText?: string): Promise<void> => {
            clickFreeCashApply(clickEvent, { ...cartIds, offerId, ctaText });
            await doUpdateCart(buildFreeCashOptInPayload(localCart, BOOLEAN_AS_STRING.TRUE, OPTIN_ACTIONS.APPLY));
        },
        [cartIds, clickEvent, doUpdateCart, localCart],
    );

    const onRemove = useCallback(
        async (offerId?: string): Promise<void> => {
            clickFreeCashRemove(clickEvent, { ...cartIds, offerId });
            await doUpdateCart(buildFreeCashOptInPayload(localCart, BOOLEAN_AS_STRING.FALSE, OPTIN_ACTIONS.REMOVE));
        },
        [cartIds, clickEvent, doUpdateCart, localCart],
    );

    const freeCashOptInLineItems = useMemo((): SavingsLineItemData[] => {
        if (isEmpty(freeCashOptInRenderingDetails)) {
            return [];
        }

        // The apply row is dropped when the response also carries the applied row
        const appliedRow = freeCashOptInRenderingDetails.find(
            ({ type }) => type.toUpperCase() === VALID_RENDERING_DETAILS_TYPE.REWARD_OFFERS_OPTIN_APPLIED,
        );
        const rowToRender = appliedRow ?? freeCashOptInRenderingDetails[0];

        const { icon, meta } = rowToRender;
        const title: SavingsLineItemData["title"] = { value: meta?.title || "" };
        // The backend sends the offer id with the row, the analytics events carry it
        const offerId: string | undefined = meta?.offer_id;
        const lineItemIcon = icon || meta?.icon || CART_V2_APPLY_COUPON_ICON;

        if (appliedRow) {
            const subtitle: SavingsLineItemData["subtitle"] = {
                value: meta?.subtitle || FREE_CASH_OPT_IN_TEXTS.TAP_TO_REMOVE,
                underline: true,
                // Only the "Tap to remove" subtitle removes Free Cash, the rest of the row does nothing
                onClick: () => onRemove(offerId),
            };

            return [
                {
                    icon: lineItemIcon,
                    title,
                    subtitle,
                    rightSection: {
                        type: SavingsRightSectionType.LABEL,
                        value: APPLY_COUPON_TEXTS.APPLIED,
                    },
                    onLoad: () => onRowLoad(title.value, offerId, APPLY_COUPON_TEXTS.APPLIED),
                },
            ];
        }

        const applyCtaText = meta?.valueCtaText || APPLY_COUPON_TEXTS.APPLY;

        return [
            {
                icon: lineItemIcon,
                title,
                rightSection: {
                    type: SavingsRightSectionType.BUTTON,
                    value: applyCtaText,
                    buttonType: SavingsLineItemButtonType.PRIMARY,
                    onClick: () => onApply(offerId, applyCtaText),
                },
                onLoad: () => onRowLoad(title.value, offerId, applyCtaText),
            },
        ];
    }, [freeCashOptInRenderingDetails, onApply, onRemove, onRowLoad]);

    return { freeCashOptInLineItems };
};
