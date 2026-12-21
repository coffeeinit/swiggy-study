import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// DLS-GAP: legacy $border-secondary #e2e2e7 differs from border_Secondary (rgba(2,6,12,0.15) ≈ #DADADF);
// light literal kept — border_Secondary is the proposed dark-mode token (follow-up)
const LEGACY_BORDER_SECONDARY = "#e2e2e7";
// DLS-GAP: 15px top padding has no spacing token (xSmall=8, small=12, x15=30)
const PLAN_CONTAINER_PADDING_TOP = "15px";
// DLS-GAP: 1px dashed separators are structural, not spacing
const DASHED_SEPARATOR = "1px dashed";
// theme.typography keys used by the plan CTAs (closest V2 matches to legacy metrics)
const BUTTON_TYPOGRAPHY = "V2.body3.neutral.bold" as const;
const CHANGE_TYPOGRAPHY = "V2.body3.neutral.medium" as const;

export const PlanContainer = styled.div<{ withFooter: boolean }>`
    display: flex;
    background: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    justify-content: space-between;
    padding: ${PLAN_CONTAINER_PADDING_TOP} ${({ theme }) => theme.spacing.medium};
    margin: auto ${({ theme }) => theme.spacing.medium} 0;
    box-shadow: 0 1px 16px rgba(0, 0, 0, 0.05);
    border-radius: 0 0 ${({ theme }) => theme.cornerRadius.medium} ${({ theme }) => theme.cornerRadius.medium};
    border-top: ${DASHED_SEPARATOR} ${LEGACY_BORDER_SECONDARY};
    ${({ withFooter }) => withFooter && "border-radius: 0; box-shadow: none;"}
`;

export const PlanDetail = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: center;
`;

export const PlanDetailName = styled(Text)`
    display: block;
`;

export const PlanChange = styled.button`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    -webkit-appearance: none;
    padding-top: ${({ theme }) => theme.spacing.xxxSmall};
    margin-top: ${({ theme }) => theme.spacing.xxxSmall};
    align-self: flex-start;
    display: flex;
    align-items: center;
    ${({ theme }) => theme.typography[CHANGE_TYPOGRAPHY]}
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Low_Emphasis};
`;

export const PlanChangeArrow = styled.span`
    margin-left: ${({ theme }) => theme.spacing.xxxSmall};
    // 10px width = spacing.x5 (exact); DLS-GAP: 9px height has no token (x4=8, x5=10)
    width: ${({ theme }) => theme.spacing.x5};
    height: 9px;
    display: inline-flex;
`;

export const PlanAdd = styled.button`
    background: transparent;
    outline: none;
    ${({ theme }) => theme.typography[BUTTON_TYPOGRAPHY]}
    // DLS-GAP: 7px top / 6px bottom padding are legacy one-offs (no tokens); 26px = spacing.x13 (exact)
    padding: ${({ theme }) => `7px ${theme.spacing.x13} 6px`};
    margin: ${({ theme }) => `5px ${theme.spacing.x3}`};
    color: ${({ theme }) => theme.colors[theme.colorMode].positive};
    text-align: center;
    text-transform: uppercase;
    border: 1px solid ${LEGACY_BORDER_SECONDARY};
    border-radius: ${({ theme }) => theme.cornerRadius.xSmall};
    align-self: center;
`;

export const PlanRemove = styled.button`
    background: transparent;
    outline: none;
    ${({ theme }) => theme.typography[BUTTON_TYPOGRAPHY]}
    // 8px = spacing.xSmall (exact); DLS-GAP: 13px/5px are legacy one-offs (no tokens)
    padding: ${({ theme }) => `${theme.spacing.xSmall} 13px 5px`};
    margin: ${({ theme }) => `5px ${theme.spacing.x3}`};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_High_Emphasis};
    text-align: center;
    text-transform: uppercase;
    border: 1px solid ${LEGACY_BORDER_SECONDARY};
    border-radius: ${({ theme }) => theme.cornerRadius.xSmall};
    align-self: center;
`;

export const PlanPrice = styled.div`
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    margin-left: ${({ theme }) => theme.spacing.medium};
`;

export const PlanPriceBase = styled(Text)`
    display: block;
    text-decoration-line: line-through;

    &:before {
        // escaped backslash — a single \ would be consumed by the tagged template
        content: "\\20b9";
        margin-right: 0.1rem;
    }
`;

export const PlanPriceFinal = styled(Text)`
    display: block;

    &:before {
        // escaped backslash — a single \ would be consumed by the tagged template
        content: "\\20b9";
        margin-right: 0.1rem;
    }
`;
