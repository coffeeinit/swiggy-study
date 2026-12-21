import { ReactNode } from "react";

import { PlanDetails } from "@swiggy-private/cart-types";
import {
    PLACEHOLDERS,
    TITLE_HEIGHT,
    TITLE_VARIANTS,
    VARIANTS,
    animatedTitleNodeBuilder,
    textParser,
    titleNodeBuilder,
} from "@swiggy-private/super-ui";

export const hasLegacyTitlePlaceholders = (text?: string) =>
    !!text &&
    (text.includes(PLACEHOLDERS.LOGO) ||
        text.includes(PLACEHOLDERS.ANIMATE_IDENTIFIER) ||
        text.includes(PLACEHOLDERS.OPEN));

export interface MembershipTemplateTitle {
    node: ReactNode;
    isAnimated: boolean;
    variant: VARIANTS;
}

export const buildTemplateTitle = (
    text: string,
    logo: string,
    planDetails: PlanDetails,
): MembershipTemplateTitle | null => {
    const { variant, text: parsedText } = textParser(text);
    const isAnimated = parsedText.includes(PLACEHOLDERS.ANIMATE_IDENTIFIER);

    const node = isAnimated
        ? animatedTitleNodeBuilder({
              displayText: parsedText,
              logo,
              eligiblePlanDetails: planDetails,
              config: TITLE_VARIANTS[variant],
              titleHeight: TITLE_HEIGHT[variant],
          })
        : titleNodeBuilder(parsedText, logo, planDetails, TITLE_VARIANTS[variant]);

    if (!node) {
        return null;
    }

    return { node, isAnimated, variant };
};
