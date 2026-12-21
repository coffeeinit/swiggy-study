import { useCallback, useContext, useMemo } from "react";

// hooks
import { useModalVisibility } from "@cart-client/hooks/useModalVisibility";
import { useGratificationPopupAnalytics } from "@cart-client/hooks/useGratificationPopupAnalytics";
import { useOneMembershipNudgeAnalytics } from "@cart-client/hooks/useOneMembershipNudgeAnalytics";
import { useOneMembershipPlanHandlers } from "@cart-client/hooks/useOneMembershipPlanHandlers";

// helpers
import { getNestedValue, isEmpty } from "@swiggy-private/js-utils";
import { getUserSuperStatus, navigateToDeeplinkGenericHelper } from "@cart-client/helpers/Cart";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";

// constants
import { GRATIFICATION_USECASES, PLAN_ADDITION_SOURCE } from "@cart-client/constants/index";
import { ONE_MEMBERSHIP_GRATIFICATION_SID } from "@cart-client/constants/StorageKeys";

// types
import { FlowType, OneMemberShipNudgeProps } from "@swiggy-private/super-ui";
import { PresentationInfo, UserSuperStatus } from "@swiggy-private/cart-types";

export const useOneMembershipNudgeProps = (): OneMemberShipNudgeProps => {
    const { cartState } = useContext(CartContext);
    const { isAnyModalVisible } = useModalVisibility();
    const { addSuperToCart, removeSuperFromCart } = useOneMembershipPlanHandlers();

    const presentationInfo = useMemo(
        () => getNestedValue(cartState, "reviewedCart.data.swiggyOneInfo.presentationInfo", {} as PresentationInfo),
        [cartState],
    );
    const itemNudgeComms = useMemo(() => presentationInfo?.item_nudge_comms || null, [presentationInfo]);
    const isComparisonNudge = useMemo(() => !isEmpty(presentationInfo?.comparison_nudge_comms), [presentationInfo]);
    const gratificationComms = useMemo(
        () => presentationInfo?.swiggy_one_nudge_gratification_card_comms || null,
        [presentationInfo],
    );
    const planDetails = useMemo(() => presentationInfo?.plan_details, [presentationInfo]);
    const removePlanMessage = useMemo(() => presentationInfo?.remove_plan_message, [presentationInfo]);

    const addSuperCallback = useCallback(
        (planId: string, planType?: string) => {
            addSuperToCart(planId, FlowType.LINE_ITEM, planType);
        },
        [addSuperToCart],
    );
    const removeSuperCallback = useCallback(() => {
        removeSuperFromCart(true);
    }, [removeSuperFromCart]);

    const userSuperStatus = useMemo(() => getUserSuperStatus(cartState.reviewedCart) as UserSuperStatus, [cartState]);

    const nudgeAnalytics = useOneMembershipNudgeAnalytics({
        itemNudgeComms,
        planDetails,
        source: isComparisonNudge
            ? PLAN_ADDITION_SOURCE.SUBSCRIPTION_RENEWAL_NUDGE
            : PLAN_ADDITION_SOURCE.CART_UPSELL_NUDGE,
        userSuperStatus,
    });
    const gratificationAnalytics = useGratificationPopupAnalytics(
        gratificationComms,
        PLAN_ADDITION_SOURCE.CART_UPSELL_NUDGE,
        GRATIFICATION_USECASES.BENIFITS,
        planDetails,
    );

    return useMemo(
        () =>
            ({
                itemNudgeComms,
                gratificationComms,
                planDetails,
                removePlanMessage,
                handlers: {
                    navigateToDeeplinkGenericHelper,
                    addSuperToCart: addSuperCallback,
                    removeSuperFromCart: removeSuperCallback,
                },
                config: { sessionKey: ONE_MEMBERSHIP_GRATIFICATION_SID, isAnyModalVisible },
                analyticsEvents: { nudgeAnalytics, gratificationAnalytics },
            }) as OneMemberShipNudgeProps,
        [
            addSuperCallback,
            gratificationAnalytics,
            gratificationComms,
            isAnyModalVisible,
            itemNudgeComms,
            nudgeAnalytics,
            planDetails,
            removePlanMessage,
            removeSuperCallback,
        ],
    );
};
