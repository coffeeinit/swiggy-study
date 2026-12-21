import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import styled, { keyframes } from "styled-components";
import { SuperButton } from "@swiggy-private/dls-web-core/dist/components/SuperButton";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

import {
    POR_REVAMP_MODAL_WIDTH,
    POR_REVAMP_CALLOUT_OVERLAP,
    POR_REVAMP_CALLOUT_SLIDE_DELAY_MS,
    POR_REVAMP_CALLOUT_SLIDE_DURATION_MS,
} from "../constants";

export const CardFooterContentWrapper = styled.section`
    display: flex;
    align-items: center;
    gap: ${(props) => props.theme.spacing.small};
`;

export const CardFooterTextContainer = styled.article`
    display: flex;
    flex-direction: column;
`;

export const Container = styled.div<{ isPHApplyCoupon?: boolean; isNewPORFlow?: boolean }>(
    ({ theme, isPHApplyCoupon, isNewPORFlow }) => ({
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: `${theme.spacing.xxLarge} ${theme.spacing.large} ${theme.spacing.large} ${theme.spacing.large}`,
        borderRadius: theme.cornerRadius.large,
        background: theme.colors[theme.colorMode].background_Primary,
        minWidth: "260px",
        position: "relative",
        ...(isPHApplyCoupon && {
            padding: theme.spacing.large,
        }),
        // sits above the payment callout, which tucks up behind it
        ...(isNewPORFlow && {
            minWidth: "unset",
            zIndex: 1,
            boxShadow: theme.elevation[theme.colorMode].lifted.boxShadow,
        }),
    }),
);

export const StyledImage = styled(Image)<{ isPHApplyCoupon?: boolean }>(({ isPHApplyCoupon }) => ({
    // Double the class (&&) to raise specificity above the DLS Image's own styled `img`
    // rule, which sets width/height/object-fit from the width+height props (here 90px x
    // 48px for a 2x fetch). Both classes land on the same <img> at equal specificity, so
    // the winner was decided purely by stylesheet injection order. Lazy chunk loading and
    // sideEffects tree-shaking can flip that order, leaving the icon at the 90px source
    // width instead of the intended 48px. && pins this override to win regardless of order.
    "&&": isPHApplyCoupon
        ? {
              width: "135px",
              display: "block",
              margin: "0 auto",
          }
        : {
              width: "48px",
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translate(-50%, -50%)",
          },
}));

export const CloseIconWrapper = styled.div<{ hasCardFooter?: boolean }>(({ theme, hasCardFooter = false }) => ({
    position: hasCardFooter ? "absolute" : "fixed",
    top: theme.spacing.small,
    right: theme.spacing.small,
}));

export const Title = styled(Text)<{ isNewPORFlow?: boolean }>(({ isNewPORFlow }) => ({
    textAlign: "center",
    alignSelf: "center",
    ...(isNewPORFlow && {
        textTransform: "uppercase",
    }),
}));

export const Subtitle = styled(Text)<{ noMarginTop?: boolean; isNewPORFlow?: boolean }>(
    ({ noMarginTop, isNewPORFlow, theme }) => ({
        textAlign: "center",
        marginTop: theme.spacing.xSmall,
        ...(isNewPORFlow && {
            marginTop: theme.spacing.large,
        }),
        ...(noMarginTop && {
            marginTop: theme.spacing.empty,
        }),
    }),
);

export const SecondarySavingsSubtitle = styled(Text)({
    textAlign: "center",
});

export const SecondaryDiscountCallout = styled(Text)(({ theme }) => ({
    textAlign: "center",
    marginTop: theme.spacing.xxxSmall,
}));

export const Description = styled(Text)<{ isNewPORFlow?: boolean }>(({ isNewPORFlow, theme }) => ({
    textAlign: "center",
    alignSelf: "center",
    marginTop: theme.spacing.xSmall,
    ...(isNewPORFlow && {
        margin: `${theme.spacing.xxSmall} ${theme.spacing.empty} ${theme.spacing.empty}`,
    }),
}));

export const CTAWrapper = styled.div<{ isNewPORFlow?: boolean }>(({ isNewPORFlow, theme }) => ({
    width: "100%",
    marginTop: isNewPORFlow ? theme.spacing.large : theme.spacing.xLarge,
}));

export const CardWithCalloutStack = styled.div({
    display: "flex",
    flexDirection: "column",
    width: `${POR_REVAMP_MODAL_WIDTH}px`,
    maxWidth: "100%",
    margin: "0 auto",
});

// Starts fully tucked behind the card, i.e. shifted up by its visible height.
const slideOutFromBehindCard = keyframes`
    from {
        transform: translateY(calc(${POR_REVAMP_CALLOUT_OVERLAP}px - 100%));
    }
    to {
        transform: translateY(0);
    }
`;

export const PaymentCallout = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
    z-index: 0;
    margin-top: -${POR_REVAMP_CALLOUT_OVERLAP}px;
    padding: ${(props) =>
        `calc(${POR_REVAMP_CALLOUT_OVERLAP}px + ${props.theme.spacing.x7}) ${props.theme.spacing.small} ${props.theme.spacing.x7}`};
    background: ${(props) => props.theme.colors[props.theme.colorMode].rain_Sub};
    border-bottom-left-radius: ${(props) => props.theme.cornerRadius.large};
    border-bottom-right-radius: ${(props) => props.theme.cornerRadius.large};
    cursor: pointer;
    animation: ${slideOutFromBehindCard} ${POR_REVAMP_CALLOUT_SLIDE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)
        ${POR_REVAMP_CALLOUT_SLIDE_DELAY_MS}ms both;

    & > :last-child {
        margin-left: ${(props) => props.theme.spacing.small};
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

export const StyledSuperButton = styled(SuperButton)<{ backgroundColor?: keyof IColors }>(
    ({ backgroundColor, theme }) => ({
        ...(backgroundColor && {
            backgroundColor: theme.colors[theme.colorMode][backgroundColor],
        }),
        width: "100%",
    }),
);
