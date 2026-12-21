import React, { memo, useMemo } from "react";

// components
import { OneBlckPlanRemoveConfirmationBottomsheet } from "@swiggy-private/dls-web-recipe-common-web/dist/components/SwiggyOne";
import {
    GratificationPopup,
    PlanRemoveConfirmationBottomsheetWrapper,
    isOneLite,
    isSwiggyBlack,
    useGetRemoveBSProps,
} from "@swiggy-private/super-ui";
import { useEffectOnce } from "@swiggy-private/core-ui";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

import { MembershipItemNudgeOverlay as MembershipItemNudgeOverlayProps } from "./type";

interface MembershipItemNudgeOverlayComponentProps extends MembershipItemNudgeOverlayProps {
    showRemovePlanConfirmation: boolean;
    setShowRemovePlanConfirmation: (value: boolean) => void;
}

const MembershipItemNudgeOverlay = ({
    planDetails,
    removePlanMessage,
    gratificationComms,
    handlers,
    config,
    analyticsEvents,
    showRemovePlanConfirmation,
    setShowRemovePlanConfirmation,
}: MembershipItemNudgeOverlayComponentProps) => {
    const { bottomSheetProps, allowPlanRemovalBottomsheet } = useGetRemoveBSProps({
        removePlanMessage,
        handlers: {
            ...handlers,
            setShowRemovePlanConfirmation,
            nudgeAnalytics: analyticsEvents.nudgeAnalytics,
        },
        planDetails,
        showRemovePlanConfirmation,
    });
    const isOneLitePlan = useMemo(() => isOneLite(planDetails), [planDetails]);
    const isSwiggyBlackPlan = useMemo(() => isSwiggyBlack(planDetails), [planDetails]);

    useEffectOnce(() => analyticsEvents.nudgeAnalytics.onImpressionOneMembershipNudge());

    const gratificationData = useMemo(() => {
        if (isEmpty(gratificationComms)) {
            return null;
        }

        return {
            sessionKey: config.sessionKey,
            currentSid: config.currentSid,
            isOneLite: isOneLitePlan,
            isSwiggyBlack: isSwiggyBlackPlan,
            gratificationComms,
            isAnyModalVisible: config.isAnyModalVisible,
            analyticsEvents: analyticsEvents.gratificationAnalytics,
        };
    }, [
        analyticsEvents.gratificationAnalytics,
        config.currentSid,
        config.isAnyModalVisible,
        config.sessionKey,
        gratificationComms,
        isOneLitePlan,
        isSwiggyBlackPlan,
    ]);

    const PlanRemoveBottomsheet = useMemo(
        () =>
            isSwiggyBlackPlan ? (
                <OneBlckPlanRemoveConfirmationBottomsheet {...bottomSheetProps} />
            ) : (
                <PlanRemoveConfirmationBottomsheetWrapper
                    removePlanMessage={removePlanMessage}
                    bottomSheetProps={bottomSheetProps}
                    planDetails={planDetails}
                />
            ),
        [bottomSheetProps, isSwiggyBlackPlan, planDetails, removePlanMessage],
    );

    return (
        <>
            {gratificationData && <GratificationPopup {...gratificationData} />}
            {allowPlanRemovalBottomsheet && PlanRemoveBottomsheet}
        </>
    );
};

export default memo(MembershipItemNudgeOverlay);
