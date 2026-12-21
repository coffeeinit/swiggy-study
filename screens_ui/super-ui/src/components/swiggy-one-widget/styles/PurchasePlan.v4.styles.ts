import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import { shimmerCss } from "./shimmer";

// Legacy $priceTopPosition: price block hangs above the CTA row (percentage of the row height).
const PRICE_TOP_POSITION = "-40%";
// DLS-GAP: 5px arrow offset has no spacing token (xxxSmall=2, xxSmall=4, xSmall=8)
const CTA_ARROW_MARGIN_LEFT = "5px";
// DLS-GAP: 19px CTA offset when no subtitle above it has no spacing token (x9=18, large=20)
const CTA_ONLY_MARGIN_TOP = "19px";
// Typography override on a Text component (guardrail exception, documented): legacy badge-text renders
// 11px/14px, V2.overline.neutral.medium is 12/16 — acceptable. But the ribbon pill clips the glyph, so the
// legacy 8px line-height is kept (rounded variant only). Flagged to design; revisit with the DLS token ask.
const OFFER_BADGE_LINE_HEIGHT = "8px";
// DLS-GAP: legacy gradient hexes — brand offer-badge colors with no DLS token equivalents
const OFFER_BADGE_GRADIENT = "linear-gradient(279.24deg, #f15b6b 3.5%, #f15b6a 40%, #f15c42 66%, #f89a4b 92%)";
const OFFER_BADGE_SHIMMER_GRADIENT =
    "linear-gradient(257.6deg, #ffffff00 8.7%, #ffeacc 38.3%, #efdf4d 53.7%, #ffffff00 96%)";
// legacy shimmer gradient pass overrides the sweep's skew (kept as a separate &:after below)
const OFFER_BADGE_SKEW_GRADIENT = "-30deg";

export const PurchasePlanContainer = styled.div`
    position: relative;
`;

export const ContainerCta = styled.div`
    position: relative;
`;

export const Subtitle = styled(Text)`
    position: relative;
    margin: ${({ theme }) => `${theme.spacing.xSmall} ${theme.spacing.medium} ${theme.spacing.xxSmall} 0`};

    &.withPrice {
        margin-top: ${({ theme }) => theme.spacing.xxSmall};
        margin-bottom: ${({ theme }) => theme.spacing.medium};
        width: 70%;
    }
`;

export const Price = styled.div`
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    top: ${PRICE_TOP_POSITION};
    right: ${({ theme }) => theme.spacing.xSmall};
`;

export const PriceBasePrice = styled(Text)`
    text-decoration-line: line-through;
`;

export const PriceFinalPrice = styled(Text)``;

export const Cta = styled.button<{ withPrice: boolean }>`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    -webkit-appearance: none;
    display: flex;
    align-items: center;
    position: relative;
    margin-top: ${({ theme }) => theme.spacing.xSmall};
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-position: under;

    ${({ withPrice, theme }) =>
        withPrice ? "text-decoration: none;" : `color: ${theme.colors[theme.colorMode].primary};`}

    &.only {
        // DLS-GAP: no spacing token (xSmall=8, small=12, x9=18, large=20); legacy value kept
        margin-top: ${CTA_ONLY_MARGIN_TOP};
    }
`;

export const CtaText = styled(Text)`
    display: inline;
`;

export const CtaArrow = styled.span`
    margin-left: ${CTA_ARROW_MARGIN_LEFT};
    margin-bottom: ${({ theme }) => theme.spacing.xxxSmall};
    // legacy 12px arrow box = spacing.small (exact match)
    width: ${({ theme }) => theme.spacing.small};
    height: ${({ theme }) => theme.spacing.small};
    display: inline-flex;
`;

// Legacy .offerContainer (default) vs .offerContainerLeft (one-tap plan): left variant sits in-flow
// above the CTA, default variant hangs off the container's right edge. Offsets have no spacing tokens.
export const OfferContainerWrapper = styled.div<{ left: boolean }>`
    ${({ left, theme }) =>
        left
            ? `position: relative;
        top: -10px;
        left: 0;`
            : `position: absolute;
        top: -4px;
        right: -${theme.spacing.medium};`}
`;

export const OfferBadge = styled(Text)<{ roundedBottom: boolean }>`
    display: inline-block;
    padding: ${({ theme, roundedBottom }) =>
        roundedBottom
            ? `${theme.spacing.xxSmall} ${theme.spacing.x5}`
            : `${theme.spacing.xxSmall} ${theme.spacing.xSmall} ${theme.spacing.xxxSmall} ${theme.spacing.x7}`};
    ${({ roundedBottom, theme }) =>
        roundedBottom &&
        `top: ${theme.spacing.xxxSmall}; line-height: ${OFFER_BADGE_LINE_HEIGHT}; border-radius: 0 0 ${theme.cornerRadius.xSmall} ${theme.cornerRadius.xSmall};`}
    background: ${OFFER_BADGE_GRADIENT};
    clip-path: ${({ roundedBottom }) =>
        roundedBottom ? "none" : "polygon(0% 0%, 100% 0%, 100% 100%, 0 100%, 8px 50%)"};

    /* shimmer sweep kept from legacy @include shimmer() */
    ${shimmerCss({ duration: "2s", from: "0%", to: "110%", width: "40px", opacity: 0.8 })}

    // intentional second &:after (legacy did the same): overrides the sweep's skew and
    // swaps in the highlight gradient pass
    &:after {
        transform: skewX(${OFFER_BADGE_SKEW_GRADIENT});
        // legacy #ffeacc ≈ warning_Sub (#FFF0CD, ΔE ≈ 3.6); #efdf4d highlight stop has no token within tolerance (kept)
        background: ${OFFER_BADGE_SHIMMER_GRADIENT};
    }
`;
