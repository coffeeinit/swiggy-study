import React, { memo, useCallback, useEffect } from "react";

import { ErrorBoundary } from "@swiggy-private/core-ui";
import {
    OneMembershipNudge,
    SWIGGY_ONE_COMPONENT,
    SWIGGY_ONE_STATE,
    getErrorBucket,
    recordSwiggyOneNREvent,
    CART_UPSELL_TEST_IDS,
    recordSwiggyOneNREventDataTestIdVisibility,
} from "@swiggy-private/super-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { useOneMembershipNudgeProps } from "./useOneMembershipNudgeProps";

interface IProps {
    isStandAloneWidget?: boolean;
    isCartV3?: boolean;
}

const OneMemberShipNudgeWrapper: React.FC<IProps> = ({ isStandAloneWidget = false, isCartV3 = false }) => {
    const props = useOneMembershipNudgeProps();

    useEffect(() => {
        recordSwiggyOneNREventDataTestIdVisibility(SWIGGY_ONE_COMPONENT.ITEM_NUDGE, CART_UPSELL_TEST_IDS.NUDGE);
        if (isEmpty(props.itemNudgeComms)) {
            recordSwiggyOneNREvent(SWIGGY_ONE_COMPONENT.ITEM_NUDGE, SWIGGY_ONE_STATE.NO_COMMS);
        } else if (props.config.isAnyModalVisible) {
            recordSwiggyOneNREvent(SWIGGY_ONE_COMPONENT.ITEM_NUDGE, SWIGGY_ONE_STATE.MODAL_BLOCKING);
        } else {
            recordSwiggyOneNREvent(SWIGGY_ONE_COMPONENT.ITEM_NUDGE, SWIGGY_ONE_STATE.MOUNTED, {
                planId: String(props.planDetails?.plan_id || ""),
                planType: props.planDetails?.type || "",
            });
        }
    }, [props.itemNudgeComms, props.config.isAnyModalVisible, props.planDetails]);

    const onItemNudgeError = useCallback((error?: Error) => {
        recordSwiggyOneNREvent(SWIGGY_ONE_COMPONENT.ITEM_NUDGE, SWIGGY_ONE_STATE.ERROR_BOUNDARY, {
            errorName: error?.name || "",
            errorBucket: getErrorBucket(error),
        });
    }, []);

    return (
        <ErrorBoundary errorFallback={onItemNudgeError}>
            <OneMembershipNudge {...props} isStandAloneWidget={isStandAloneWidget} isCartV2 isCartV3={isCartV3} />
        </ErrorBoundary>
    );
};

export default memo(OneMemberShipNudgeWrapper);
