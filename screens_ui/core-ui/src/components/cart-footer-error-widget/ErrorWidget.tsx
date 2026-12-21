import React, { memo, useMemo } from "react";

// interfaces
import { CART_ERROR_CTA, CART_STATUS_CODES, CLICKED_CTA, ItemLimitExceededItem } from "@swiggy-private/cart-types";

// helpers
import { format } from "../../utils/String";
import {
    ErrorWidgetEventPayload,
    buildErrorHalfCardEventPayload,
    getErrorWidgetAttrs,
    getErrorWidgetMessage,
} from "../../helpers/Error";
import { useEffectOnce } from "@core-ui/hooks/UseEffectOnce";
import { ErrorWidgetAttr } from "@core-ui/interfaces/cart";

// DLS component — handles HalfCardHOC overlay when showOverlay is set
import { ErrorWidget as ErrorWidgetContent } from "@swiggy-private/dls-web-recipe-common-web/dist/components/ErrorWidget";

// constants
import { ERROR_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";

export interface ErrorWidgetProps {
    statusCode: CART_STATUS_CODES;
    titleMessage?: string;
    statusMessage?: string;
    ctaText?: string;
    secondaryCtaText?: string;
    ctaIcon?: string;
    ctaAction?: string;
    secondaryCtaAction?: string;
    unServiceableItemsCount?: number;
    action: (cta: string) => void;
    isIrctcCart?: boolean;
    isPopCart?: boolean;
    getErrorWidgetAttrs?: (props: ErrorWidgetProps) => ErrorWidgetAttr;
    errorData?: {
        maxAllowedCartWeightInGrams?: number;
        maxAllowedCartVolumeInCc?: number;
        restaurantName?: string;
        itemLimitExceededList?: ItemLimitExceededItem[];
    };
    onImpression?: (payload: ErrorWidgetEventPayload) => void;
    onClickAnalytics?: (payload: ErrorWidgetEventPayload) => void;
    /** Swaps the CTA labels for a loader and makes them inert while a cart update is in flight. */
    isCtaLoading?: boolean;
    titleMaxLines?: number;
    isQuickCheckout?: boolean;
    isCartV3?: boolean;
}

function ErrorWidget(props: ErrorWidgetProps) {
    const getAttrs = props?.getErrorWidgetAttrs;
    const attrs = getAttrs ? getAttrs(props) : getErrorWidgetAttrs(props);
    const { title, message, cta, secondaryCtaText, headerIcon, genericIcon, showOverlay, isCtaDisabled } = attrs ?? {};
    const unaviableItemsCount = props.unServiceableItemsCount?.toString() || "";
    const finalMessage = useMemo(
        () => getErrorWidgetMessage(message, props.statusCode, props.errorData),
        [message, props.statusCode, props.errorData],
    );
    const itemsList = props.errorData?.itemLimitExceededList?.map(({ title, imageId, quantity }) => ({
        title,
        imageId,
        quantity,
    }));

    let finalTitle = title;

    // repalce items count if error is due to unavailable items
    if (props.ctaAction && props.ctaAction.toLowerCase() === CART_ERROR_CTA.REMOVE_UNAVAILABLE_ITEMS) {
        finalTitle = format(title, unaviableItemsCount);
    }

    const ctaActionsArrowEligible = [
        CART_ERROR_CTA.GOTO_SIMILAR_RESTAURANTS,
        CART_ERROR_CTA.VIEW_SIMILAR_RESTAURANTS,
        CART_ERROR_CTA.GO_TO_HOME,
    ];
    const showArrowIcon = Boolean(
        props.ctaAction && ctaActionsArrowEligible.includes(props.ctaAction?.toLowerCase() as CART_ERROR_CTA),
    );

    const onClick = React.useCallback(() => {
        props.onClickAnalytics?.(buildErrorHalfCardEventPayload(props, CLICKED_CTA.PRIMARY));
        const fallbackAction =
            props.statusCode === CART_STATUS_CODES.MINIMUM_ORDER_VALUE_NOT_MET ? CART_ERROR_CTA.ADD_MORE_ITEMS : "retry";
        props.action(props.ctaAction || fallbackAction);
    }, [props]);

    const handleSecondaryCtaClick = React.useCallback(() => {
        props.onClickAnalytics?.(buildErrorHalfCardEventPayload(props, CLICKED_CTA.SECONDARY));
        props.action(props.secondaryCtaAction || "retry");
    }, [props]);

    const actionButtonType = React.useMemo(() => {
        if (props.statusCode === CART_STATUS_CODES.MINIMUM_ORDER_VALUE_NOT_MET) {
            return "primary";
        }
        if (props.isIrctcCart) {
            if (
                props.ctaAction === CART_ERROR_CTA.ENTER_PNR ||
                props.ctaAction === CART_ERROR_CTA.SELECT_ANOTHER_STATION
            ) {
                return "primary";
            }

            return props?.isIrctcCart ? "tertiary" : "primary";
        }
        return "primary";
    }, [props.isIrctcCart, props.ctaAction, props.statusCode]);

    useEffectOnce(() => {
        props.onImpression?.(buildErrorHalfCardEventPayload(props));
    });

    return (
        <ErrorWidgetContent
            title={finalTitle}
            message={finalMessage}
            cta={cta}
            secondaryCtaText={secondaryCtaText}
            headerIcon={headerIcon}
            genericIcon={genericIcon}
            showOverlay={showOverlay}
            itemsList={itemsList}
            isCtaLoading={props.isCtaLoading}
            titleMaxLines={props.titleMaxLines}
            isQuickCheckout={props.isQuickCheckout}
            showArrowIcon={showArrowIcon}
            actionButtonType={actionButtonType}
            onPrimaryCtaClick={onClick}
            onSecondaryCtaClick={handleSecondaryCtaClick}
            testIds={{
                container: ERROR_WIDGET_TEST_IDS.CONTAINER,
                title: ERROR_WIDGET_TEST_IDS.TITLE,
                message: ERROR_WIDGET_TEST_IDS.MESSAGE,
                ctaButton: ERROR_WIDGET_TEST_IDS.CTA_BUTTON,
                ctaButtonSecondary: ERROR_WIDGET_TEST_IDS.CTA_BUTTON_SECONDARY,
            }}
            cornerRadius={props.isCartV3 ? "halfRounded" : undefined}
            isDisabled={isCtaDisabled}
        />
    );
}

export default memo(ErrorWidget);
