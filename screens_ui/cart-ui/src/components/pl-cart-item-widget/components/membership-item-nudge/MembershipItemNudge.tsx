import React, { memo, useCallback, useState } from "react";

// components
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

// types
import { PL_MEMBERSHIP_ACTION, PLMembershipAction } from "@swiggy-private/cart-types";

import { MEMBERSHIP_LOCK_CLOUDINARY_SIZE, MEMBERSHIP_LOCK_SIZE } from "./constants";
import NudgeCtaButton from "./NudgeCtaButton";
import NudgeDescription from "./NudgeDescription";
import NudgeNameRow from "./NudgeNameRow";
import NudgePriceRow from "./NudgePriceRow";
import { BottomRow, Content, LockImage, Nudge } from "./styles";
import MembershipItemNudgeOverlay from "./MembershipItemNudgeOverlay";
import { MembershipItemNudgeProps } from "./type";

const MembershipItemNudge = ({
    name,
    image_id: imageId,
    price,
    description,
    cta,
    style,
    onCtaClick,
    onDescriptionClick,
    overlay,
}: MembershipItemNudgeProps) => {
    const [showRemovePlanConfirmation, setShowRemovePlanConfirmation] = useState(false);
    const planDetails = overlay?.planDetails;

    const handleCtaClick = useCallback(
        (action: PLMembershipAction) => {
            if (overlay && (action === PL_MEMBERSHIP_ACTION.ADD_PLAN || action === PL_MEMBERSHIP_ACTION.UPGRADE_PLAN)) {
                overlay.handlers.addSuperToCart(String(overlay.planDetails?.plan_id || ""), overlay.planDetails?.type);
                overlay.analyticsEvents.nudgeAnalytics.onClickAddPlanCta();
            }

            if (overlay && action === PL_MEMBERSHIP_ACTION.REMOVE_PLAN) {
                overlay.analyticsEvents.nudgeAnalytics.onClickRemovePlanCta();
                if (!isEmpty(overlay.removePlanMessage)) {
                    setShowRemovePlanConfirmation(true);
                } else {
                    overlay.handlers.removeSuperFromCart(cta?.text || "");
                    recordNREvent({
                        eventType: NEWRELIC_TABLES.EMPTY_REMOVE_PLAN_MESSAGE,
                    });
                }
            }

            onCtaClick?.(action);
        },
        [onCtaClick, overlay, cta?.text],
    );

    const handleDescriptionClick = useCallback(
        (redirectLink: string) => {
            if (overlay && !isEmpty(redirectLink)) {
                overlay.handlers.navigateToDeeplinkGenericHelper(redirectLink);
                overlay.analyticsEvents.nudgeAnalytics.onClickViewAllBenefits();
            }

            onDescriptionClick?.(redirectLink);
        },
        [onDescriptionClick, overlay],
    );

    const hasDescription = description?.some((item) => !isEmpty(item.text)) ?? false;
    const inlineActions = !hasDescription;

    if (isEmpty(name) && !hasDescription && isEmpty(price) && isEmpty(cta?.text) && isEmpty(overlay)) {
        return null;
    }

    const hasRow = !(isEmpty(name) && !hasDescription && isEmpty(price) && isEmpty(cta?.text));

    return (
        <>
            {hasRow && (
                <Nudge style={style} data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.CONTAINER}>
                    {!isEmpty(imageId) && (
                        <LockImage aria-hidden="true" data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.LOCK}>
                            <Image
                                cloudinaryId={imageId || ""}
                                width={MEMBERSHIP_LOCK_SIZE}
                                height={MEMBERSHIP_LOCK_SIZE}
                                cloudinaryWidth={MEMBERSHIP_LOCK_CLOUDINARY_SIZE}
                                cloudinaryHeight={MEMBERSHIP_LOCK_CLOUDINARY_SIZE}
                            />
                        </LockImage>
                    )}
                    <Content $inlineActions={inlineActions}>
                        <NudgeNameRow name={name} planDetails={planDetails} inlineActions={inlineActions} />
                        {(hasDescription || !isEmpty(price) || !isEmpty(cta?.text)) && (
                            <BottomRow $inlineActions={inlineActions}>
                                <NudgeDescription
                                    description={description}
                                    onDescriptionClick={handleDescriptionClick}
                                />
                                <NudgeCtaButton cta={cta} onCtaClick={handleCtaClick} />
                                <NudgePriceRow price={price} />
                            </BottomRow>
                        )}
                    </Content>
                </Nudge>
            )}
            {overlay && (
                <MembershipItemNudgeOverlay
                    {...overlay}
                    showRemovePlanConfirmation={showRemovePlanConfirmation}
                    setShowRemovePlanConfirmation={setShowRemovePlanConfirmation}
                />
            )}
        </>
    );
};

export default memo(MembershipItemNudge);
