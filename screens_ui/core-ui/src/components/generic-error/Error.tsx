import React, { MouseEventHandler, useCallback, useEffect, useRef, useState, useMemo } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { getThemeAwareCloudinaryUrl } from "@core-ui/helpers/Image";
import {
    RETRY,
    DEFAULT_ERROR_MESSAGE,
    DEFAULT_ERROR_TITLE,
    ERROR_IMAGE_ID_UX4,
    DINEOUT_ERROR_IMAGE_ID,
    DINEOUT_DEFAULT_ERROR_IMAGE_MAX_DIMENSIONS,
    DATA_TEST_ID,
    TOING_ERROR_IMAGE_ID,
} from "./constants";
import { useEffectOnce } from "@core-ui/hooks/UseEffectOnce";

import { isEmpty } from "@swiggy-private/js-utils";
import {
    isDineoutCheckoutFlow as checkIsDineoutCheckoutFlow,
    isToingAppFlow as checkIsToingAppFlow,
} from "@core-ui/helpers/Channel";
import { SpriteIconWeb } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb";
import {
    ErrorContainer,
    ErrorContent,
    ErrorImage,
    ErrorMsg,
    ErrorMsgAfterTitle,
    ErrorSecondMsg,
    ErrorTextContent,
    ErrorBackButton,
    ActionButton,
    ActionsSection,
} from "./styles";
import QuickCheckoutError from "./QuickCheckoutError";

type ActionType = {
    onClick: VoidFunction;
    text?: string;
} | null;

type PrimaryActionType = {
    onClick: VoidFunction;
    text: string;
    timeDisabledFor?: number;
} | null;

export interface ErrorProps {
    pageImpressionEvent?: VoidFunction; // Callback for NR logging, page load processing etc
    action?: ActionType;
    imageId?: string;
    trim?: boolean;
    className?: string;
    contentClassName?: string;
    titleClassName?: string;
    imageClassName?: string;
    textContentClassName?: string;
    message?: string;
    secondMessage?: string;
    title?: string;
    primaryAction?: PrimaryActionType;
    dataTestId?: string;
    onBackCTA?: VoidFunction;
    isHalfHeightImage?: boolean;
    errorImageMaxWidth?: number;
    errorImageMaxHeight?: number;
    isQuickCheckoutError?: boolean;
    isCartV3?: boolean;
}

const defaultAction = {
    onClick: (): void => window.location.reload(),
    text: RETRY,
};

const GenericError: React.FunctionComponent<ErrorProps> = (props) => {
    const { primaryAction, action = defaultAction } = props;
    const { message = DEFAULT_ERROR_MESSAGE, title = DEFAULT_ERROR_TITLE, secondMessage = "" } = props;
    const intervalIdRef = useRef(-1);
    const [timeLeft, setTimeLeft] = useState(props?.primaryAction?.timeDisabledFor || 0);

    const isToingAppFlow = useMemo(() => checkIsToingAppFlow(), []);
    const isDineoutCheckoutFlow = useMemo(() => checkIsDineoutCheckoutFlow(), []);
    /** UX4 default swap + layout: Dineout checkout only; explicit imageId is always respected. */
    const isDineoutDefaultImage = !props.imageId && !isToingAppFlow && isDineoutCheckoutFlow;

    // Determine UX4 mode and other variants
    const isUx4 = true; // Based on the original logic, UX4 is always true for certain elements

    useEffectOnce(() => {
        props.pageImpressionEvent?.();
        if (props.primaryAction?.timeDisabledFor) {
            intervalIdRef.current = window.setInterval(() => {
                setTimeLeft((t) => t - 1);
            }, 1000);
        }
        return () => {
            clearInterval(intervalIdRef.current);
        };
    });

    useEffect(() => {
        if (timeLeft <= 0) {
            clearInterval(intervalIdRef.current);
        }
    }, [timeLeft]);

    const onClickPrimaryAction: MouseEventHandler<HTMLButtonElement> = useCallback(
        (event) => {
            event.preventDefault();
            if (props.primaryAction) {
                props.primaryAction.onClick();
            }
        },
        [props.primaryAction],
    );

    const onClick: MouseEventHandler<HTMLButtonElement> = useCallback(
        (event) => {
            event.preventDefault();
            if (action) {
                action.onClick();
            }
        },
        [action],
    );

    const handleBackClick: MouseEventHandler<HTMLButtonElement> = useCallback(
        (event) => {
            event.preventDefault();
            props?.onBackCTA?.();
        },
        [props],
    );

    const getImageUrl = useCallback((): string => {
        let defaultImageId = ERROR_IMAGE_ID_UX4;
        if (isToingAppFlow) {
            defaultImageId = TOING_ERROR_IMAGE_ID;
        } else if (isDineoutCheckoutFlow) {
            defaultImageId = DINEOUT_ERROR_IMAGE_ID;
        }

        return getThemeAwareCloudinaryUrl(props.imageId || defaultImageId, {
            trim: props.trim ?? true,
        });
    }, [props.imageId, props.trim, isToingAppFlow, isDineoutCheckoutFlow]);

    if (props?.isQuickCheckoutError) {
        return (
            <QuickCheckoutError
                title={title}
                primaryActionText={primaryAction?.text}
                onClickPrimaryAction={onClickPrimaryAction}
                isCartV3={props.isCartV3}
            />
        );
    }

    return (
        <ErrorContainer className={props.className} data-testid={props.dataTestId}>
            {!isEmpty(props.onBackCTA) && (
                <ErrorBackButton onClick={handleBackClick} data-testid={DATA_TEST_ID.ERROR_BACK_BUTTON}>
                    <SpriteIconWeb iconName={"arrowBack24"} fillColor="text_Med_Emphasis" />
                </ErrorBackButton>
            )}
            <ErrorContent
                className={props.contentClassName}
                ux4={!props.imageId && !isDineoutDefaultImage}
                hasImage={!!props.imageId || isDineoutDefaultImage}
                isToingAppFlow={isToingAppFlow}
            >
                <ErrorImage
                    className={props.imageClassName}
                    ux4={!props.imageId && !isToingAppFlow && !isDineoutDefaultImage}
                    halfHeight={props.isHalfHeightImage}
                    crossOrigin="anonymous"
                    src={getImageUrl()}
                    alt={title}
                    maxWidth={
                        props.errorImageMaxWidth ??
                        (isDineoutDefaultImage ? DINEOUT_DEFAULT_ERROR_IMAGE_MAX_DIMENSIONS.WIDTH : undefined)
                    }
                    maxHeight={
                        props.errorImageMaxHeight ??
                        (isDineoutDefaultImage ? DINEOUT_DEFAULT_ERROR_IMAGE_MAX_DIMENSIONS.HEIGHT : undefined)
                    }
                />
                <ErrorTextContent className={props.textContentClassName} ux4={isUx4}>
                    {title && (
                        <Text
                            data-testid={DATA_TEST_ID.ERROR_TITLE}
                            className={props.titleClassName}
                            variant="V2.heading2.neutral.bold"
                            color="text_Highest_Emphasis"
                        >
                            {title}
                        </Text>
                    )}
                    {title ? (
                        <ErrorMsgAfterTitle ux4={isUx4}>
                            <Text variant="V2.body2.neutral.regular" color="text_Med_Emphasis">
                                {message}
                            </Text>
                        </ErrorMsgAfterTitle>
                    ) : (
                        <ErrorMsg ux4={isUx4}>
                            <Text variant="V2.body2.neutral.regular" color="text_Med_Emphasis">
                                {message}
                            </Text>
                        </ErrorMsg>
                    )}
                    {secondMessage && (
                        <ErrorSecondMsg>
                            <Text variant="V2.body2.neutral.regular" color="text_Med_Emphasis">
                                {secondMessage}
                            </Text>
                        </ErrorSecondMsg>
                    )}
                </ErrorTextContent>
                {(primaryAction || action !== null) && (
                    <ActionsSection>
                        {primaryAction && (
                            <ActionButton
                                onClick={onClickPrimaryAction}
                                variant="fullwidth"
                                buttonType="primary"
                                buttonSize="large"
                                data-testid={DATA_TEST_ID.ERROR_PRIMARY_ACTION}
                            >
                                {primaryAction.text} {timeLeft > 0 ? `(${timeLeft}s)` : ""}
                            </ActionButton>
                        )}
                        {action != null && (
                            <ActionButton
                                onClick={onClick}
                                variant="fullwidth"
                                buttonType="secondary"
                                buttonSize="large"
                                data-testid={DATA_TEST_ID.ERROR_SECONDARY_ACTION}
                            >
                                {action.text || RETRY}
                            </ActionButton>
                        )}
                    </ActionsSection>
                )}
            </ErrorContent>
        </ErrorContainer>
    );
};

export default GenericError;
