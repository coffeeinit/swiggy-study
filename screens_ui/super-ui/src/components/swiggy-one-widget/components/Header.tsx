// deps
import React, { memo, useMemo } from "react";

// internal deps
import { Image, AriaHidden, isEmpty } from "@swiggy-private/core-ui";

// helpers
import { getBoldTitle, getPrefixedTestId } from "@super-ui/helpers/String";

// constants
import { ONE_WIDGET_TEST_IDS } from "@super-ui/test-ids/one-widget";
import { TITLE_BOLD } from "@super-ui/constants/SwiggyOne";

// styles
import { HeaderContainer, HeaderIcon, HeaderText } from "../styles/SwiggyOneWidget.v4.styles";

export interface HeaderProps {
    title: string;
    showTitleShimmer: boolean;
    logoCtx: {
        logo: string;
    };
    testIdPrefix?: string;
    isOneActiveUser?: boolean;
    isBenefitListPresent?: boolean;
    chipText?: string;
    headerColor?: string;
    showBorder?: boolean;
    autoScaleWidth?: boolean;
}

const Header: React.FC<HeaderProps> = ({
    title,
    showTitleShimmer,
    logoCtx,
    testIdPrefix,
    isOneActiveUser = false,
    isBenefitListPresent = false,
    chipText,
    headerColor,
    showBorder = true,
    autoScaleWidth = false,
}: HeaderProps) => {
    const headerTestId = useMemo(() => getPrefixedTestId(ONE_WIDGET_TEST_IDS.HEADER, testIdPrefix), [testIdPrefix]);
    const boldTitle = useMemo(() => getBoldTitle(title ?? "", TITLE_BOLD.OPEN, TITLE_BOLD.CLOSE), [title]);
    const withChipText = !isEmpty(chipText) || autoScaleWidth;

    return (
        <AriaHidden as="div">
            <HeaderContainer border={showBorder && isOneActiveUser && isBenefitListPresent} shimmer={showTitleShimmer}>
                <HeaderIcon withChipText={withChipText}>
                    <Image imageId={logoCtx?.logo ?? ""} lazy={false} />
                </HeaderIcon>

                {/* typography/color owned by Text variant (dark-mode aware); headerColor is a backend-driven override */}
                <HeaderText
                    asElement="h2"
                    variant="V2.body1.neutral.medium"
                    color="text_High_Emphasis"
                    data-testid={headerTestId}
                    customColor={headerColor ? { light: headerColor, dark: headerColor } : undefined}
                    dangerouslySetInnerHTML={{ __html: boldTitle }}
                />
            </HeaderContainer>
        </AriaHidden>
    );
};

export default memo(Header);
