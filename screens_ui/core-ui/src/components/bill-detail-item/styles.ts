import styled, { css } from "styled-components";

/**
 * Typography/color migrated from BillDetailItem.scss to theme-aware DLS tokens.
 * Layout-only rules stay as plain CSS; text styles read from theme.typography["V2.*"]
 * and theme.colors[theme.colorMode] (dark-mode safe).
 */

interface DisplayProps {
    $isGrandTotal?: boolean;
    $inTooltip?: boolean;
    $inTooltipNested?: boolean;
}

export const Display = styled.div<DisplayProps>`
    ${({ theme, $isGrandTotal }) =>
        $isGrandTotal ? theme.typography["V2.body2.neutral.bold"] : theme.typography["V2.body2.neutral.regular"]};
    color: ${({ theme, $isGrandTotal }) =>
        $isGrandTotal
            ? theme.colors[theme.colorMode].text_High_Emphasis
            : theme.colors[theme.colorMode].text_Med_Emphasis};
    margin-top: ${({ theme }) => theme.spacing.xSmall};

    &:not(:first-child) {
        margin-top: ${({ theme }) => theme.spacing.small};
    }

    ${({ $isGrandTotal }) =>
        $isGrandTotal &&
        css`
            padding: ${({ theme }) => theme.spacing.xxSmall} 0;
        `}

    ${({ $inTooltip }) =>
        $inTooltip &&
        css`
            margin-top: calc(${({ theme }) => theme.spacing.small} - 1px);
        `}

    ${({ $inTooltipNested }) =>
        $inTooltipNested &&
        css`
            margin-top: 0;
            padding-top: ${({ theme }) => theme.spacing.xSmall};
        `}
`;

export const DisplayInfoText = styled.div`
    width: 80%;
    margin-top: ${({ theme }) => theme.spacing.xSmall};
`;

// Always-on variant in tooltips: displayInfoText + displayInfoTextTooltipDisplay were both applied on
// base; bold stacks on top when freeDelCommsStyles.infoTextBold is set.
export const DisplayInfoTextTooltipDisplay = styled(DisplayInfoText)<{ $bold?: boolean }>`
    width: 75%;
    ${({ theme }) => theme.typography["V2.body3.neutral.regular"]};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Low_Emphasis};

    ${({ $bold }) =>
        $bold &&
        css`
            ${({ theme }) => theme.typography["V2.body3.neutral.bold"]};
            color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis};
            > div > img {
                top: calc(${({ theme }) => theme.spacing.xxxSmall} + 1px);
            }
        `}
`;

export const DisplayInfoTextValue = styled.div`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
    white-space: nowrap;
`;

export const DisplayValue = styled.div`
    text-align: flex-end;
    display: flex;
    justify-content: flex-end;
`;

export const DisplayValueIntermediate = styled.div`
    margin-right: ${({ theme }) => theme.spacing.xxSmall};
    white-space: nowrap;
`;

export const DisplayValueIcon = styled.div`
    margin-right: calc(${({ theme }) => theme.spacing.xxSmall} + 3px);
`;

// AriaHidden is a function component and does not forward the aria-hidden attr through styled(),
// so intermediate-text wrappers set it via .attrs on a plain div instead (payment-alert precedent).
export const IntermediateTextBase = styled.div.attrs({ "aria-hidden": true })`
    margin-right: ${({ theme }) => theme.spacing.xxSmall};
    white-space: nowrap;
`;

export const IntermediateTextStrikeoff = styled(IntermediateTextBase)`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis} !important;
    text-decoration: line-through;
`;

export const IntermediateTextStrikeoffNested = styled(IntermediateTextStrikeoff)`
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Low_Emphasis} !important;
`;

// Extends DisplayValue so tooltips keep the flex/justify-content layout (base composed
// displayValue + displayValueInTooltip on one div). font-weight 400 is a tooltip-only override:
// this container is not a text node — children carry their own typography presets.
export const DisplayValueInTooltip = styled(DisplayValue)`
    font-weight: 400;
`;

export const Separator = styled.div<{ $inTooltip?: boolean }>`
    margin: ${({ theme }) => theme.spacing.medium} 0;
    display: block;
    border-top: 1px dashed ${({ theme }) => theme.colors[theme.colorMode].border_Subtle_Secondary};
    ${({ $inTooltip }) =>
        $inTooltip &&
        css`
            margin: ${({ theme }) => theme.spacing.small} 0 calc(${({ theme }) => theme.spacing.small} + 1px);
        `}
`;

export const Title = styled.div<{ $inTooltip?: boolean }>`
    ${({ theme }) => theme.typography["V2.body1.neutral.bold"]};
    padding-bottom: ${({ theme }) => theme.spacing.medium};
    margin-left: ${({ theme }) => theme.spacing.large};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_High_Emphasis};

    /* logo injected at runtime by replaceText() as <img class="bill-detail-logo"> */
    & img.bill-detail-logo {
        height: calc(${({ theme }) => theme.spacing.large} - 5px);
        position: relative;
        top: calc(${({ theme }) => theme.spacing.xxSmall} / 2);
    }

    ${({ $inTooltip }) =>
        $inTooltip &&
        css`
            margin-left: 0;
            padding-bottom: ${({ theme }) => theme.spacing.xxSmall};
            word-break: break-word;
        `}
`;

// class name passed to replaceText() so runtime-injected <img> tags pick up logo sizing
export const BILL_DETAIL_LOGO_CLASS = "bill-detail-logo";

export const TransparentLine = styled.div`
    height: ${({ theme }) => theme.spacing.xxLarge};
    background-color: transparent;
`;

export const Row = styled.div<{ $noGap?: boolean }>`
    display: flex;
    justify-content: space-between;

    ${({ $noGap }) =>
        $noGap &&
        css`
            justify-content: start;
            gap: ${({ theme }) => theme.spacing.xxSmall};
        `}
`;

export const RowAlign = styled(Row)<{ $align?: "center" | "flex-start" }>`
    align-items: ${({ $align }) => $align || "center"};
`;

export const RowName = styled(Row)<{ $centerAligned?: boolean }>`
    align-items: ${({ $centerAligned }) => ($centerAligned ? "center" : "baseline")};
`;

export const RowValue = styled.div`
    text-align: right;
`;

export const RowValueBullEyeXp = styled.div`
    margin-top: calc(${({ theme }) => theme.spacing.xxxSmall} / 2);
    color: ${({ theme }) => theme.colors[theme.colorMode].primary};
`;

// Composed CTA: base applied displayInfoTextValue + rowValueBullEyeXp on one div (shared by
// Display.tsx and TooltipDisplay.tsx).
export const ValueCtaText = styled(RowValueBullEyeXp)`
    ${DisplayInfoTextValue};
`;

export const RowSavings = styled.div<{ $isSuper?: boolean }>`
    ${({ theme }) => theme.typography["V2.body3.neutral.regular"]};
    text-align: right;
    margin-top: calc(${({ theme }) => theme.spacing.xxxSmall} / 2);

    ${({ theme, $isSuper }) =>
        $isSuper &&
        css`
            // legacy $super-text-color (#00a99d) ≈ rating_Medium (#28AF9F, ΔE ≈ 3.3)
            color: ${theme.colors[theme.colorMode].rating_Medium};
        `}
`;

export const RowDisplayText = styled.div`
    white-space: pre-line;
`;

export const ToolTipDisplay = styled.div`
    margin-top: ${({ theme }) => theme.spacing.xSmall};
    // legacy $black-grape-70 (#686b78) has no theme token; nearest themed equivalent is text_Med_Emphasis
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis};
`;

export const Icon = styled.div`
    min-width: calc(${({ theme }) => theme.spacing.xxLarge} + 1px);
    margin-right: ${({ theme }) => theme.spacing.xxSmall};
`;

export const IconOneLite = styled.div`
    margin-right: ${({ theme }) => theme.spacing.xxSmall};
    min-width: calc(${({ theme }) => theme.spacing.xxLarge} * 2 + 2px);
`;

// typography owned by theme-resolved variant tokens; the ₹ glyph itself lives in JSX
export const Rupee = styled.span`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
`;

export const Negative = styled.span`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
    color: ${({ theme }) => theme.colors[theme.colorMode].positive};
`;

export const ValueWrapper = styled.div`
    display: flex;
    white-space: pre-wrap;
`;

export const ValueTextBase = styled.span`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_High_Emphasis};
    white-space: nowrap;
`;

export const ValueTextStrikeoff = styled(ValueTextBase)`
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis} !important;
    text-decoration: line-through;
`;

export const ValueTextPadded = styled(ValueTextBase)`
    color: ${({ theme }) => theme.colors[theme.colorMode].positive} !important;
    margin-left: ${({ theme }) => theme.spacing.xxxSmall};
`;

export const ValueTextRupee = styled(ValueTextBase)`
    // 600 = V2.body2.neutral.bold's weight (same metrics as regular otherwise); !important
    // beats the meta-driven inline fontWeight from getValueTextFontStyles
    font-weight: 600 !important;
`;

export const ValueTextAddTip = styled(ValueTextBase)`
    color: ${({ theme }) => theme.colors[theme.colorMode].primary};
`;

export const TooltipTrigger = styled.div<{ $disableBorder?: boolean }>`
    ${({ theme }) => theme.typography["V2.body2.neutral.regular"]};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_Med_Emphasis};
    border-bottom: 1px dashed;

    ${({ $disableBorder }) =>
        $disableBorder &&
        css`
            border-bottom: none;
        `}

    & img,
    & svg {
        // Halo carried from BillDetailItem.scss — masks the dashed border behind the icon.
        // Uses the themed page background so the mask stays invisible in dark mode too.
        box-shadow: 0px ${({ theme }) => theme.spacing.xSmall} 0px ${({ theme }) => theme.spacing.xSmall}
            ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    }
`;

export const TooltipDisplayTxtFlex = styled.div<{ $withBorder?: boolean }>`
    div {
        display: flex;
        gap: calc(${({ theme }) => theme.spacing.xxxSmall} + 1px);
    }

    ${({ $withBorder }) =>
        $withBorder &&
        css`
            border-bottom: 1px dashed;
        `}
`;

export const DisplayTextLogo = styled.div`
    display: inline-block;
    height: calc(${({ theme }) => theme.spacing.large} - 5px);
    position: relative;
    top: calc(${({ theme }) => theme.spacing.xxSmall} / 2);
`;
