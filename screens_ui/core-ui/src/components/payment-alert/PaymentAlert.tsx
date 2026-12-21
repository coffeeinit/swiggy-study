// libs
import React, { ReactElement, useCallback, useState, useRef, RefObject, useEffect, useMemo } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { IFullWidthButtonProps } from "@swiggy-private/dls-web-core/dist/components/FullWidthButton/types";

// components
import { BottomSheet, BottomSheetChildrenProps } from "../../components/bottom-sheet";
import { replaceText } from "../../helpers/HtmlFormatter";
import { ACCESSIBILITY_ROLES } from "@swiggy-private/core-types";

// widgets
import PaymentMethodIcon from "../../widgets/payment-method-icon/PaymentMethodIcon";

// utils
import { useFocusTrap } from "../../hooks/UseFocusTrap";
import { getCloudinaryUrl } from "../../helpers/Image";
import { isEmpty } from "@swiggy-private/js-utils";

// types
import { PaymentAlertProps } from "./types";

// constants
import { PAYMENT_ALERT_HEADER_TITLE_ID, PAYMENT_ALERT_CONTENT_ID, PAYMENT_ALERT_TEST_IDS } from "./constants";

//hooks
import { useFocusDialog } from "../../hooks/useFocusDialog";
import { getActiveElement } from "../../helpers/ActiveElement";

import {
    PAYMENT_ALERT_ICON_CLASS,
    PaymentAlertHeader,
    PaymentAlertHeaderInfo,
    PaymentAlertHeaderTitle,
    PaymentAlertHeaderMessage,
    PaymentAlertHeaderContainer,
    PaymentAlertHeaderContent,
    PaymentAlertContent,
    PaymentAlertContentRow,
    PaymentAlertInfo,
    PaymentAlertAction,
    PaymentAlertActionSingle,
    PaymentAlertActionSecondary,
    PaymentAlertActionSub,
} from "./styles";

const ICON_PAYMENT_ALERT_V4 = "PaymentLogos/paymentIcons/error";

type AlertContentProps = Omit<PaymentAlertProps, "hideOnOverlayClick" | "onClose"> & {
    setAction: (fn: VoidFunction) => void;
};

/* narrow pick of IFullWidthButtonProps — spreading the full HTMLProps-based
   interface into the styled FullWidthButton trips its stricter ref typing */
interface IPaymentAlertButtonProps extends Pick<
    IFullWidthButtonProps,
    "onClick" | "variant" | "subLabel" | "isDisabled" | "type"
> {
    "data-testid": string;
}

const AlertContentComponent = React.memo(function AlertContent(
    props: AlertContentProps & BottomSheetChildrenProps,
): React.ReactElement {
    const {
        setAction,
        primaryAction,
        secondaryAction,
        close,
        hideIcon,
        renderPrimaryCTA: renderPrimaryCTAProp,
    } = props;

    const iconUrl = getCloudinaryUrl(props.icon || ICON_PAYMENT_ALERT_V4, {
        trim: true,
    });
    const headerDivRef = useRef<HTMLElement | null>(null);
    const previouslyFocusedElement = useRef<HTMLElement | null>(null);
    useEffect(() => {
        previouslyFocusedElement.current = getActiveElement();
    }, []);

    useFocusDialog(headerDivRef, previouslyFocusedElement);

    const handlePrimaryActionClick = useCallback((): void => {
        setAction(primaryAction.onClick);
        close();
    }, [close, primaryAction.onClick, setAction]);

    const handleSecondaryActionClick = useCallback((): void => {
        if (!secondaryAction) {
            close();
            return;
        }

        // setting after close action to secondary action handler
        setAction(secondaryAction.onClick);
        close();
    }, [close, secondaryAction, setAction]);

    const PrimaryActionButton = props.secondaryAction ? PaymentAlertAction : PaymentAlertActionSingle;

    const renderPrimaryCTA = useMemo((): ReactElement => {
        const buttonProps: IPaymentAlertButtonProps = {
            onClick: handlePrimaryActionClick,
            variant: "primary",
            subLabel: props.primaryAction.subText,
            "data-testid": PAYMENT_ALERT_TEST_IDS.PRIMARY_ACTION_BUTTON,
        };

        if (renderPrimaryCTAProp && typeof renderPrimaryCTAProp === "function") {
            return renderPrimaryCTAProp(buttonProps);
        }

        return <PrimaryActionButton {...buttonProps}>{props.primaryAction.text}</PrimaryActionButton>;
    }, [PrimaryActionButton, handlePrimaryActionClick, props.primaryAction, renderPrimaryCTAProp]);

    return (
        <div
            role={ACCESSIBILITY_ROLES.ALERTDIALOG}
            aria-labelledby={PAYMENT_ALERT_HEADER_TITLE_ID}
            aria-describedby={PAYMENT_ALERT_CONTENT_ID}
        >
            <PaymentAlertHeader data-testid={PAYMENT_ALERT_TEST_IDS.HEADER}>
                <PaymentAlertHeaderInfo>
                    {props.info && (
                        <PaymentAlertContentRow id={PAYMENT_ALERT_CONTENT_ID}>
                            <Text
                                variant="V2.body3.neutral.regular"
                                color="text_Med_Emphasis"
                                as={PaymentAlertInfo}
                                data-testid={PAYMENT_ALERT_TEST_IDS.ALERT_INFO}
                            >
                                {props.info} {!isEmpty(props.subInfo) && props.subInfo}
                            </Text>
                        </PaymentAlertContentRow>
                    )}
                    <PaymentAlertHeaderContainer>
                        <div>
                            {!hideIcon && (
                                <PaymentMethodIcon
                                    src={iconUrl}
                                    data-testid={PAYMENT_ALERT_TEST_IDS.HEADER_ICON}
                                    parentClassName={PAYMENT_ALERT_ICON_CLASS}
                                />
                            )}
                        </div>
                        <PaymentAlertHeaderContent>
                            <Text
                                variant="V2.heading2.neutral.bold"
                                color="text_Highest_Emphasis"
                                id={PAYMENT_ALERT_HEADER_TITLE_ID}
                                as={PaymentAlertHeaderTitle}
                                data-testid={PAYMENT_ALERT_TEST_IDS.HEADER_TITLE}
                                ref={headerDivRef as RefObject<HTMLDivElement>}
                                tabIndex={0}
                                role={ACCESSIBILITY_ROLES.HEADING}
                                aria-level={3}
                            >
                                {props.title || ""}
                            </Text>
                            <Text
                                variant="V2.body2.neutral.regular"
                                color="text_Med_Emphasis"
                                as={PaymentAlertHeaderMessage}
                                data-testid={PAYMENT_ALERT_TEST_IDS.HEADER_MESSAGE}
                            >
                                {replaceText(props.message || "")}
                            </Text>
                        </PaymentAlertHeaderContent>
                    </PaymentAlertHeaderContainer>
                </PaymentAlertHeaderInfo>
            </PaymentAlertHeader>
            <PaymentAlertContent data-testid={PAYMENT_ALERT_TEST_IDS.CONTENT}>
                <PaymentAlertContentRow>{renderPrimaryCTA}</PaymentAlertContentRow>

                {props.secondaryAction && (
                    <PaymentAlertContentRow>
                        <PaymentAlertActionSecondary
                            onClick={handleSecondaryActionClick}
                            color="primary"
                            buttonSize="medium"
                            data-testid={PAYMENT_ALERT_TEST_IDS.SECONDARY_ACTION_BUTTON}
                        >
                            <div>{props.secondaryAction.text}</div>
                            {props.secondaryAction.subText && (
                                <PaymentAlertActionSub>{props.secondaryAction.subText}</PaymentAlertActionSub>
                            )}
                        </PaymentAlertActionSecondary>
                    </PaymentAlertContentRow>
                )}
            </PaymentAlertContent>
        </div>
    );
});

function PaymentAlert(props: PaymentAlertProps): ReactElement {
    const { hideOnOverlayClick = true, onClose, hideCloseIcon = false, closeButtonDataTestId, ..._props } = props;
    const [actionOnClose, setActionOnClose] = useState<VoidFunction | undefined>();
    const _onClose = useCallback((): void => {
        actionOnClose && actionOnClose();
        onClose && onClose();
    }, [onClose, actionOnClose]);

    useFocusTrap();
    return (
        <BottomSheet
            hideOnOverlayClick={hideOnOverlayClick}
            onClose={_onClose}
            hideCloseIcon={hideCloseIcon}
            closeButtonDataTestId={closeButtonDataTestId}
        >
            {(bProps: BottomSheetChildrenProps): React.ReactElement => (
                <AlertContentComponent {...bProps} {..._props} setAction={setActionOnClose} />
            )}
        </BottomSheet>
    );
}

export default React.memo(PaymentAlert);
