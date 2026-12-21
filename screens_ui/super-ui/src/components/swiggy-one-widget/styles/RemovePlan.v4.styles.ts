import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { BottomSheetHeaderBg } from "@super-ui/widgets/bottom-sheet-header-bg";

// DLS-GAP: header band is legacy art height (no token: large=20, xLarge=24)
const HEADER_HEIGHT = "60px";
// DLS-GAP: footer action buttons are legacy half-card CTAs (48px ≈ no token; only-child 52px)
const ACTION_BUTTON = { height: "48px", heightOnlyChild: "52px", width: "48%" };
// DLS-GAP: footer bar top/bottom paddings are legacy one-offs (no tokens: 19px / 41px)
const FOOTER_PADDING = { top: "19px", bottom: "41px" };
// DLS-GAP: legacy $border-sub-primary #f9decf differs from button_background_outline_border
// (rgba(255,82,0,0.2) ≈ #FBDCC8 on primary_Sub); light literal kept
const LEGACY_BORDER_SUB_PRIMARY = "#f9decf";
// DLS-GAP: 1px solid borders are structural, not spacing
const SOLID_BORDER = "1px solid";

export const RemovePlanContainer = styled.div`
    background: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
`;

export const Header = styled.div`
    height: ${HEADER_HEIGHT};
    position: relative;
`;

export const HeaderTitle = styled(Text)`
    position: absolute;
    top: ${({ theme }) => theme.spacing.large};
    left: ${({ theme }) => theme.spacing.large};
`;

export const Content = styled.div`
    padding: ${({ theme }) => `${theme.spacing.x15} ${theme.spacing.medium}`};
`;

export const ContentContainer = styled.div`
    box-shadow: ${({ theme }) => theme.elevation[theme.colorMode].cards_And_Navigations.boxShadow};
    border-radius: ${({ theme }) => theme.cornerRadius.medium};
    padding: ${({ theme }) => theme.spacing.large};
`;

export const ContentContainerTitle = styled(Text)`
    & .currency {
        color: ${({ theme }) => theme.colors[theme.colorMode].primary};
    }
`;

export const ContentContainerBody = styled(Text)`
    margin-top: ${({ theme }) => theme.spacing.x5};
`;

// DLS-GAP: no 95%-alpha surface token (background_Overlay_Light is 0.15); footer is opaque
// background_Primary; dark spec pending
export const Footer = styled.div`
    background: ${({ theme }) => theme.colors[theme.colorMode].background_Primary};
    box-shadow: ${({ theme }) => theme.elevation[theme.colorMode].cards_And_Navigations.boxShadow};
    padding: ${FOOTER_PADDING.top} ${({ theme }) => theme.spacing.medium} ${FOOTER_PADDING.bottom};
`;

export const Actions = styled(Text)`
    display: flex;
    justify-content: space-between;
`;

export const ActionsPrimaryButton = styled.button`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    -webkit-appearance: none;
    display: flex;
    align-items: center;
    justify-content: center;
    height: ${ACTION_BUTTON.height};
    width: ${ACTION_BUTTON.width};
    background: ${({ theme }) => theme.colors[theme.colorMode].primary};
    color: ${({ theme }) => theme.colors[theme.colorMode].text_inverse_Highest_Emphasis};
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
    border-radius: ${({ theme }) => theme.cornerRadius.small};

    &:only-child {
        height: ${ACTION_BUTTON.heightOnlyChild};
    }
`;

export const ActionsSecondaryButton = styled.button`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    -webkit-appearance: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${ACTION_BUTTON.width};
    height: ${ACTION_BUTTON.height};
    color: ${({ theme }) => theme.colors[theme.colorMode].primary};
    background: ${({ theme }) => theme.colors[theme.colorMode].primary_Sub};
    // DLS-GAP: legacy $border-sub-primary #f9decf differs from button_background_outline_border
    // (rgba(255,82,0,0.2) ≈ #FBDCC8 on primary_Sub); light literal kept
    border: ${SOLID_BORDER} ${LEGACY_BORDER_SUB_PRIMARY};
    box-sizing: border-box;
    box-shadow: 0px 2px 16px rgba(0, 0, 0, 0.05);
    border-radius: ${({ theme }) => theme.cornerRadius.small};
`;

// legacy fullBackground sizing applied directly to the SVG so it stretches with the header
export const FullBackground = styled(BottomSheetHeaderBg)`
    position: relative;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
`;
