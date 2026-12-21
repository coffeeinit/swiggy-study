// deps
import React, { memo } from "react";

// internal deps
import { AriaHidden, format } from "@swiggy-private/core-ui";

// components
import { TickIcon } from "@super-ui/widgets/tick-icon";

// interfaces
import { OneBenefit } from "@super-ui/interfaces/SwiggyOne";

// constants
import { ONE_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { UX4_PRIMARY_ORANGE } from "@super-ui/constants/Color";

// styles
import { BenefitItemTitle, BenefitItemSubTitle, BenefitTickIcon } from "../styles/Benefits.v4.styles";

interface BenefitItemProps {
    benefit: OneBenefit;
    idx: number;
    color?: string;
}
const BenefitItem: React.FC<BenefitItemProps> = ({ benefit, idx }: BenefitItemProps) => {
    const dataTestId = format(ONE_WIDGET_TEST_IDS.BENEFITS_LIST_ITEM, String(idx));

    return (
        <AriaHidden as="div" data-testid={dataTestId}>
            <BenefitTickIcon>
                <TickIcon color={benefit.color ? benefit.color : UX4_PRIMARY_ORANGE} />
            </BenefitTickIcon>
            <BenefitItemTitle
                shimmer={!!benefit.show_shimmer}
                variant="V2.body2.neutral.bold"
                color="text_High_Emphasis"
            >
                {benefit.title}
            </BenefitItemTitle>
            <BenefitItemSubTitle
                $applyCustomClass={!!benefit.applyCustomClass}
                variant="V2.body2.neutral.regular"
                color="text_Med_Emphasis"
                dangerouslySetInnerHTML={{ __html: benefit.sub_title }}
            />
        </AriaHidden>
    );
};
export default memo(BenefitItem);
