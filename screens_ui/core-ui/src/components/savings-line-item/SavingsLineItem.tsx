// deps
import React, { memo, isValidElement, type ReactNode } from "react";

// helpers
import { isEmpty } from "@core-ui/helpers/Utils";

// styles
import { Container, Content, LeftImage, RightSection, ShimmerTitle, AppliedCircle, AppliedTickIcon } from "./styles";

// dls
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import type { IColors } from "@swiggy-private/dls-web-common/dist/components/types";
import type { ITypographyV2 } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export interface ISavingsLineItemText {
    text?: string;
    color?: keyof IColors;
    variant?: keyof ITypographyV2;
}

export interface SavingsLineItemProps {
    title?: ISavingsLineItemText;
    leftImage?: string;
    subtitle?: ISavingsLineItemText | ReactNode;
    rightText?: ISavingsLineItemText;
    onRightSectionClick?: () => void;
    testId?: string;
    /** Plays the positive shimmer sweep over the title text while true. */
    isTitleShimmering?: boolean;
    /** Replaces the left image with a positive circle + tick for the applied state. */
    isApplied?: boolean;
}

const DEFAULT_VARIANT = "V2.body2.neutral.medium";
const DEFAULT_COLOR = "text_High_Emphasis";
const LEFT_IMAGE_SIZE = "24px";

const hasSubtitle = (subtitle?: ISavingsLineItemText | ReactNode) => {
    if (isEmpty(subtitle)) return false;
    if (isValidElement(subtitle)) return true;
    return !isEmpty((subtitle as ISavingsLineItemText).text);
};

const SavingsLineItem = ({
    title,
    leftImage,
    subtitle,
    rightText,
    onRightSectionClick,
    testId,
    isTitleShimmering,
    isApplied,
}: SavingsLineItemProps) => {
    if (isEmpty(title?.text) && !hasSubtitle(subtitle) && isEmpty(rightText?.text)) {
        return null;
    }

    const renderRightSection = () => {
        if (isEmpty(rightText?.text)) return null;

        const isClickable = Boolean(onRightSectionClick);

        return (
            <RightSection
                as={isClickable ? "button" : "div"}
                type={isClickable ? "button" : undefined}
                onClick={onRightSectionClick}
                data-testid={testId}
            >
                <Text variant={rightText?.variant || DEFAULT_VARIANT} color={rightText?.color || DEFAULT_COLOR}>
                    {rightText?.text}
                </Text>
            </RightSection>
        );
    };

    const renderSubtitle = () => {
        if (isEmpty(subtitle)) return null;
        if (isValidElement(subtitle)) return subtitle;

        const subtitleText = subtitle as ISavingsLineItemText;
        if (isEmpty(subtitleText.text)) return null;

        return (
            <Text variant={subtitleText.variant || DEFAULT_VARIANT} color={subtitleText.color || DEFAULT_COLOR}>
                {subtitleText.text}
            </Text>
        );
    };

    const renderTitle = () => {
        if (isEmpty(title?.text)) return null;
        const titleText = (
            <Text variant={title?.variant || DEFAULT_VARIANT} color={title?.color || DEFAULT_COLOR}>
                {title?.text}
            </Text>
        );
        if (!isTitleShimmering) {
            return titleText;
        }
        return <ShimmerTitle data-testid="savings-line-item-shimmer-title">{titleText}</ShimmerTitle>;
    };

    const renderLeftImage = () => {
        if (isApplied) {
            return (
                <AppliedCircle data-testid="savings-line-item-applied-circle">
                    <AppliedTickIcon />
                </AppliedCircle>
            );
        }
        if (isEmpty(leftImage)) return null;

        return <Image cloudinaryId={leftImage} width={LEFT_IMAGE_SIZE} height={LEFT_IMAGE_SIZE} />;
    };

    return (
        <Container>
            {(isApplied || !isEmpty(leftImage)) && <LeftImage>{renderLeftImage()}</LeftImage>}
            <Content>
                {renderTitle()}
                {renderSubtitle()}
            </Content>
            {renderRightSection()}
        </Container>
    );
};

export default memo(SavingsLineItem);
