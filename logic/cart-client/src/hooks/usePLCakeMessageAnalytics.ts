import { useCallback, useContext } from "react";

// contexts
import { AnalyticsContext } from "@swiggy-private/checkout-core";

// analytics
import {
    clickAddCakeMessagePill,
    clickCloseBottomAddMsgHalfCard,
    clickCloseBottomHalfCard,
    impressionAddCakeMessagePill,
    impressionBottomHalfCard,
    impressionMessageBottomHalfCard,
} from "@cart-client/analytics/events/CartItemPersonalised";

// types
import { AddCakeMessageWidgetType } from "@cart-client/interfaces/Cart";

interface UsePLCakeMessageAnalyticsProps {
    context: string;
    pillText: AddCakeMessageWidgetType;
    showSelectCakeHalfCard: boolean;
    showAddCakeMessageHalfCard: boolean;
}

export const usePLCakeMessageAnalytics = ({
    context,
    pillText,
    showSelectCakeHalfCard,
    showAddCakeMessageHalfCard,
}: UsePLCakeMessageAnalyticsProps) => {
    const { clickEvent, impressionEvent } = useContext(AnalyticsContext);

    const onAddCakeMessagePillImpression = useCallback(() => {
        impressionAddCakeMessagePill(impressionEvent, context, pillText);
    }, [impressionEvent, context, pillText]);

    const onAddCakeMessagePillClick = useCallback(() => {
        clickAddCakeMessagePill(clickEvent, context, pillText);
    }, [clickEvent, context, pillText]);

    const onHalfCardImpression = useCallback(() => {
        if (showSelectCakeHalfCard) {
            impressionBottomHalfCard(impressionEvent, context, pillText);
        }
    }, [showSelectCakeHalfCard, impressionEvent, context, pillText]);

    const onMessageHalfCardImpression = useCallback(() => {
        if (showAddCakeMessageHalfCard) {
            impressionMessageBottomHalfCard(impressionEvent, context, "cake half card");
        }
    }, [showAddCakeMessageHalfCard, impressionEvent, context]);

    const onHalfCardClick = useCallback(() => {
        clickCloseBottomHalfCard(clickEvent, context, pillText);
    }, [clickEvent, context, pillText]);

    const onMessageHalfCardClick = useCallback(() => {
        clickCloseBottomAddMsgHalfCard(clickEvent, context, pillText);
    }, [clickEvent, context, pillText]);

    return {
        onAddCakeMessagePillImpression,
        onAddCakeMessagePillClick,
        onHalfCardImpression,
        onMessageHalfCardImpression,
        onHalfCardClick,
        onMessageHalfCardClick,
    };
};
