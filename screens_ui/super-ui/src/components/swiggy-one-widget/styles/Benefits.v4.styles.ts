import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import { shimmerCss } from "./shimmer";

// DLS-GAP: tick-icon gutter and subtitle optical indent are legacy one-offs (no 5px/3px tokens)
const TICK_ICON_MARGIN_RIGHT = "5px";
const SUB_TITLE_PADDING_LEFT = "3px";

export const BenefitContainer = styled.div`
    position: relative;
    margin-top: ${({ theme }) => theme.spacing.small};
`;

// legacy `.benefitItem:not(:first-child)` applied to the repeated AriaHidden rows —
// the margin lives on the list so it lands on the repeated element, not the inner wrapper
export const BenefitListWrapper = styled.ul`
    & > * + * {
        margin-top: ${({ theme }) => theme.spacing.xSmall};
    }
`;

export const BenefitItemTitle = styled(Text)<{ shimmer: boolean }>`
    display: inline;

    /* shimmer sweep kept from legacy @include shimmer() */
    ${({ shimmer }) => shimmer && shimmerCss({ duration: "1s", from: "0%", to: "95%" })}
`;

export const BenefitItemSubTitle = styled(Text)<{ $applyCustomClass?: boolean }>`
    display: inline;
    padding-left: ${SUB_TITLE_PADDING_LEFT};
    // legacy .benefitItemDoSubTitle bolded <em> only when the backend sets applyCustomClass
    // (dineout-cart-client cartHelper) — plain .benefitItemSubTitle never bolded it
    ${({ $applyCustomClass }) =>
        $applyCustomClass &&
        `
        & em {
            font-weight: bold;
        }
    `}
`;

export const BenefitTickIcon = styled.span`
    margin-right: ${TICK_ICON_MARGIN_RIGHT};
    display: inline-flex;
`;
