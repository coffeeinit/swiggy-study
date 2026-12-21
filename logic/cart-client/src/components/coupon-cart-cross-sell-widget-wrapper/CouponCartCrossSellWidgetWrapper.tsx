/* eslint-disable @typescript-eslint/naming-convention */
import React, { memo, useCallback, useContext, useEffect, useRef } from "react";

import { ErrorBoundary } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import { CouponCartCrossSellWidget } from "@swiggy-private/cart-ui";
import { AdsCartVoucherCrossSellWidgetRequest } from "@swiggy-private/cart-types";
import { AnalyticsContext } from "@swiggy-private/checkout-core";

import { CartContext } from "@cart-client/contexts/CartContext";
import { UpdateCartContext } from "@cart-client/contexts/UpdateCartContext";
import { getCartId } from "@cart-client/helpers/Cart";
import {
    buildAdsCartVoucherCrossSellWidgetRequest,
    clearCustomerOptInAfterRemove,
    getCouponCartCrossSellContent,
    getManualRemoveFlag,
    isCouponCartCrossSellLocked,
    isCouponCartCrossSellRedeemed,
    setCustomerOptInAfterRemove,
    setManualRemoveFlag,
    ensureCouponCartCrossSellManualRemoveFromCart,
    shouldShowCouponCartCrossSellWidget,
} from "@cart-client/helpers/CouponCartCrossSell";
import {
    clickCartVoucherAdditionCta,
    CouponCartCrossSellCtaAction,
    impressionCartVoucherWidget,
} from "@cart-client/analytics/events/CouponCartCrossSell";
import { recordDoFoodCrossPollWidgetVisibility } from "@cart-client/helpers/CouponCartCrossSellNREvents";

const CouponCartCrossSellWidgetWrapper: React.FC = () => {
    const {
        cartState: { reviewedCart: cartResponse, localCart },
    } = useContext(CartContext);
    const { doUpdateCart, updateCartInProgress } = useContext(UpdateCartContext);
    const { impressionEvent, clickEvent } = useContext(AnalyticsContext);

    const content = getCouponCartCrossSellContent(cartResponse?.data);
    // Widget chrome follows BE state only; LS isRemove is sticky for attach + popup, not UI lock.
    const isLocked = isCouponCartCrossSellLocked(content);
    const isAdded = isCouponCartCrossSellRedeemed(content);
    const cartId = getCartId(cartResponse);
    const originalCartId = String(cartResponse?.data?.originalCartId ?? "");

    useEffect(() => {
        ensureCouponCartCrossSellManualRemoveFromCart(cartResponse?.data);
    }, [cartResponse?.data, content?.offer_id]);

    const lastWidgetVisibilityKeyRef = useRef<string | null>(null);

    useEffect(() => {
        // Match the render guard below — observability only.
        const isWidgetVisible = shouldShowCouponCartCrossSellWidget(content) && !isEmpty(content);
        const visibilityKey = `${content?.offer_id ?? ""}:${isWidgetVisible}`;
        if (lastWidgetVisibilityKeyRef.current === visibilityKey) {
            return;
        }
        lastWidgetVisibilityKeyRef.current = visibilityKey;
        recordDoFoodCrossPollWidgetVisibility({
            visible: isWidgetVisible,
            cartId,
            offerId: content?.offer_id,
        });
    }, [cartId, content]);

    const updateCartWithCrossSellWidget = useCallback(
        (widgetOverride?: AdsCartVoucherCrossSellWidgetRequest) => {
            if (isEmpty(content?.offer_id)) return;

            // Sticky voucher is attached in doUpdateCart (usePerformCartUpdate /
            // usePerformMROFoodCartUpdate) unless an explicit widget override is
            // provided here (ADD / remove before LS commit).
            void doUpdateCart({
                ...localCart,
                ...(!isEmpty(widgetOverride) ? { ads_cart_voucher_cross_sell_widget: widgetOverride } : {}),
            });
        },
        [content?.offer_id, doUpdateCart, localCart],
    );

    const handleImpression = useCallback(() => {
        if (isEmpty(content)) return;
        impressionCartVoucherWidget(impressionEvent, {
            cartId,
            originalCartId,
            buttonState: String(content.state),
            titleText: content.title?.text,
        });
    }, [content, cartId, originalCartId, impressionEvent]);

    const handleAdd = useCallback(() => {
        if (isEmpty(localCart) || isEmpty(content) || isEmpty(content.offer_id)) return;
        clickCartVoucherAdditionCta(clickEvent, {
            cartId,
            originalCartId,
            ctaAction: content.cta_info?.cta_button?.text?.toLowerCase() || CouponCartCrossSellCtaAction.ADD,
            basePrice: content.base_price,
            titleText: content.title?.text,
        });

        if (getManualRemoveFlag(content.offer_id)) {
            setCustomerOptInAfterRemove(content.offer_id);
        }
        // Manual-remove stays sticky once true; Add does not clear LS.
        updateCartWithCrossSellWidget(buildAdsCartVoucherCrossSellWidgetRequest(content.offer_id, true));
    }, [content, localCart, updateCartWithCrossSellWidget, clickEvent, cartId, originalCartId]);

    const handleRemove = useCallback(() => {
        if (isEmpty(localCart) || isEmpty(content) || isEmpty(content.offer_id)) return;

        const offerId = content.offer_id;

        clickCartVoucherAdditionCta(clickEvent, {
            cartId,
            originalCartId,
            ctaAction: content.cta_info?.cta_button?.text?.toLowerCase() || CouponCartCrossSellCtaAction.ADDED,
            basePrice: content.base_price,
            titleText: content.title?.text,
        });

        clearCustomerOptInAfterRemove(offerId);
        setManualRemoveFlag(offerId, true);
        updateCartWithCrossSellWidget(buildAdsCartVoucherCrossSellWidgetRequest(offerId, false));
    }, [content, localCart, updateCartWithCrossSellWidget, clickEvent, cartId, originalCartId]);

    if (!shouldShowCouponCartCrossSellWidget(content) || isEmpty(content)) {
        return null;
    }

    return (
        <ErrorBoundary errorContent={null}>
            <CouponCartCrossSellWidget
                content={content}
                isLocked={isLocked}
                isAdded={isAdded}
                updating={updateCartInProgress}
                onAdd={handleAdd}
                onRemove={handleRemove}
                onImpression={handleImpression}
            />
        </ErrorBoundary>
    );
};

export default memo(CouponCartCrossSellWidgetWrapper);
