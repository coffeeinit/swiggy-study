import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// DLS-GAP: 1px solid borders are structural, not spacing
const SOLID_BORDER = "1px solid";
// DLS-GAP: CTA arrow box matches the RightArrow glyph's aspect ratio (no token)
const CTA_ARROW = { width: "9px", height: "8px" };

export const FooterContainer = styled.div`
    padding: ${({ theme }) => `${theme.spacing.x5} ${theme.spacing.medium}`};
    background: ${({ theme }) => theme.colors[theme.colorMode].primary_Sub};
    margin: 0 ${({ theme }) => theme.spacing.medium};
    border-bottom-left-radius: ${({ theme }) => theme.cornerRadius.medium};
    border-bottom-right-radius: ${({ theme }) => theme.cornerRadius.medium};
    border: ${SOLID_BORDER} ${({ theme }) => theme.colors[theme.colorMode].border_Tertiary};
    border-top-width: 0;
`;

export const Heading = styled(Text)`
    width: 100%;
    margin-right: ${({ theme }) => theme.spacing.xxSmall};
`;

export const Cta = styled.button`
    background: none;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    -webkit-appearance: none;
    display: inline-flex;
    align-items: center;
`;

export const CtaText = styled(Text)`
    display: inline;
`;

export const CtaArrow = styled.span`
    // legacy 4px offset = spacing.xxSmall (exact match)
    margin-left: ${({ theme }) => theme.spacing.xxSmall};
    width: ${CTA_ARROW.width};
    height: ${CTA_ARROW.height};
    display: inline-flex;
`;
