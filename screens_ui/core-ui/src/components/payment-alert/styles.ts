import styled from "styled-components";
import { FullWidthButton } from "@swiggy-private/dls-web-core/dist/components/FullWidthButton";
import { TextButton } from "@swiggy-private/dls-web-core/dist/components/TextButton";

// class name passed to PaymentMethodIcon's parentClassName string prop
export const PAYMENT_ALERT_ICON_CLASS = "payment-alert-icon";

/* legacy visual values with no DLS token equivalent:
   27px reserves room for the bottom-sheet close icon over the title;
   22px is the header payment-icon tile; 6px nudges it below the row top */
const BOTTOM_SHEET_CLOSE_ICON_WIDTH = "27px";
const ALERT_ICON_WIDTH = "22px";
const ALERT_ICON_TOP_OFFSET = "6px";

export const PaymentAlertHeader = styled.div`
    display: flex;
    padding: ${({ theme }) => `${theme.spacing.xLarge} ${theme.spacing.medium} ${theme.spacing.large}`};
`;

export const PaymentAlertHeaderInfo = styled.div`
    flex: 1;
`;

export const PaymentAlertHeaderTitle = styled.div`
    margin-top: ${({ theme }) => theme.spacing.small};
    outline: 0;
    width: calc(100% - ${BOTTOM_SHEET_CLOSE_ICON_WIDTH});
`;

export const PaymentAlertHeaderMessage = styled.div`
    margin-top: ${({ theme }) => theme.spacing.small};
`;

export const PaymentAlertHeaderContainer = styled.div`
    display: flex;

    & .${PAYMENT_ALERT_ICON_CLASS} {
        border: none !important;
        width: ${ALERT_ICON_WIDTH} !important;
        margin-right: ${({ theme }) => theme.spacing.small};
        margin-top: ${ALERT_ICON_TOP_OFFSET};
    }
`;

export const PaymentAlertHeaderContent = styled.div`
    width: 100%;
`;

export const PaymentAlertContent = styled.div`
    padding: ${({ theme }) => `${theme.spacing.small} ${theme.spacing.medium} ${theme.spacing.xxSmall}`};
`;

export const PaymentAlertContentRow = styled.div`
    padding: 0;
`;

export const PaymentAlertInfo = styled.div`
    text-transform: uppercase;
`;

/* base styled FullWidthButton so the primary CTA union (with ActionSingle) type-checks */
export const PaymentAlertAction = styled(FullWidthButton)`
    width: 100%;
`;

export const PaymentAlertActionSingle = styled(PaymentAlertAction)`
    margin-bottom: ${({ theme }) => theme.spacing.xLarge};
`;

export const PaymentAlertActionSecondary = styled(TextButton)`
    text-transform: capitalize;
    margin: ${({ theme }) => `${theme.spacing.xSmall} 0`};
`;

export const PaymentAlertActionSub = styled.div`
    margin-top: ${({ theme }) => theme.spacing.xxxSmall};
`;
