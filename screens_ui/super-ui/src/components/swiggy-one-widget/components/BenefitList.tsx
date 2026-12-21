// deps
import React, { memo, useMemo } from "react";

// internal deps
import { ScreenReaderOnly } from "@swiggy-private/core-ui";

// components
import BenefitItem from "./BenefitItem";

// interfaces
import { OneBenefit } from "@super-ui/interfaces/SwiggyOne";

// constants
import { ACCESSIBLITY_TEXTS } from "@super-ui/constants/SwiggyOne";
import { ONE_WIDGET_TEST_IDS } from "@super-ui/test-ids/one-widget";

// helpers
import { getPrefixedTestId } from "@super-ui/helpers/String";

import { BenefitContainer, BenefitListWrapper } from "../styles/Benefits.v4.styles";

interface BenefitListProps {
    benefits: OneBenefit[];
    testIdPrefix?: string;
}

const BenefitList: React.FC<BenefitListProps> = ({ benefits, testIdPrefix }: BenefitListProps) => {
    const accessibilityText = useMemo(() => {
        let text = ACCESSIBLITY_TEXTS.PLAN_BENEFITS;
        benefits.forEach((benefit) => {
            text += `${benefit.title} ${benefit.sub_title}. `;
        });
        return text;
    }, [benefits]);

    const benefitsTestId = useMemo(() => getPrefixedTestId(ONE_WIDGET_TEST_IDS.BENEFITS, testIdPrefix), [testIdPrefix]);

    if (benefits.length === 0) {
        return null;
    }

    return (
        <BenefitContainer data-testid={benefitsTestId}>
            <ScreenReaderOnly text={accessibilityText} />
            <BenefitListWrapper>
                {benefits.map((benefit, idx) => (
                    <BenefitItem benefit={benefit} key={idx} idx={idx} />
                ))}
            </BenefitListWrapper>
        </BenefitContainer>
    );
};

export default memo(BenefitList);
