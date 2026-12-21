// deps
import React, { useMemo, memo, useCallback, SVGProps, ReactNode } from "react";

// internl-deps
import { format, getAddressInfo, useEffectOnce } from "@swiggy-private/core-ui";
import { COMMON_HEADER_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { default as HomeIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/homeFilled/16";
import { default as HomeNotificationIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/homeFilledNotification/16";
import { default as LocationIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/locationFilled/16";
import { default as LocationNotificationIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/locationFilledNotification/16";
import { default as WorkIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/workFilled/16";
import { default as WorkNotificationIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/workFilledNotification/16";
import { ADDRESS_CATEGORIES } from "@swiggy-private/core-types";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types";

// helpers
import { getHeaderAddressAnnotationText, mapAddressCategoryToAddressType } from "@cart-ui/helpers/CartHeader";

//constants
import { ACCESSIBILITY_TEXTS, TEXTS } from "@cart-ui/constants";

// widgets
import {
    AnnotationContainerStyled,
    AddressIconStyled,
    ContainerStyled,
    SubtitleStyled,
    TitleStyled,
    AddressInfoContainerStyled,
    AddressInfoStyled,
    ChevronRightIconStyled,
    StyledDeliveryAddressIcon,
    ContentStyled,
    TitleTextStyled,
    CartHeaderContentContainer,
    ToingHeaderSeparatorStyled,
} from "./CartHeaderContent.style";
import { UserAddress, IPreOrderData } from "@swiggy-private/cart-types";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import { getSlaText } from "@cart-ui/helpers/DeliverySpeed";
import { isEmpty } from "@swiggy-private/js-utils";
import { hasInvalidAddressCategory } from "@cart-ui/helpers/CartFooter";
import { isToingFlow } from "@swiggy-private/checkout-core";
import { formatCartHeaderAnnotationHtml, getPreOrderDeliveryInfo } from "@cart-ui/helpers/PreOrderDeliveryInfo";
import { getToingHeaderTextStyles } from "@cart-ui/helpers/AddressTextColor";

export interface ToingHeaderContentProps {
    restaurantName: ReactNode;
    handleRestaurantNameClick: VoidFunction;
    selectedAddress?: UserAddress | null;
    onAddressDropdownClick?: VoidFunction;
    onImpressionCartHeaderContent: VoidFunction;
    onClickCartHeaderDropdown: VoidFunction;
    showAddressNudgeIcon?: boolean;
    hasStamp?: boolean;
    isRtbXpEnabled?: boolean;
    preOrderDataInfo?: IPreOrderData;
    userLoggedIn?: boolean;
    onImpressionSla?: VoidFunction;
}

const SLA_TEXT_FORMAT = "{0} to {1}";

const DeliveryAddressIcon = memo(function DeliveryAddressIcon({
    category,
    showAddressNudgeIcon,
    iconColor,
}: {
    category?: number;
    showAddressNudgeIcon?: boolean;
    iconColor: keyof IColors;
}) {
    let deliveryIcon: (props: SVGProps<SVGSVGElement>) => JSX.Element;

    switch (category) {
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_HOME:
            deliveryIcon = showAddressNudgeIcon ? HomeNotificationIcon : HomeIcon;
            break;
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_WORK:
            deliveryIcon = showAddressNudgeIcon ? WorkNotificationIcon : WorkIcon;
            break;
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_FRIENDS_AND_FAMILY:
            deliveryIcon = showAddressNudgeIcon ? HomeNotificationIcon : HomeIcon;
            break;
        default:
            deliveryIcon = showAddressNudgeIcon ? LocationNotificationIcon : LocationIcon;
            break;
    }
    return (
        <StyledDeliveryAddressIcon
            data-testid={`${COMMON_HEADER_TEST_IDS.DELIVERY_ADDRESS_ICON}_${mapAddressCategoryToAddressType(category || 0)}`}
            Icon={deliveryIcon}
            fillColor={iconColor}
            strokeColor={iconColor}
        />
    );
});

const ToingHeaderContent = ({
    restaurantName,
    selectedAddress,
    onAddressDropdownClick,
    onImpressionCartHeaderContent,
    onClickCartHeaderDropdown,
    showAddressNudgeIcon,
    hasStamp = false,
    isRtbXpEnabled = false,
    preOrderDataInfo,
    userLoggedIn,
    onImpressionSla,
}: ToingHeaderContentProps) => {
    const addressInfo = useMemo(() => getAddressInfo(selectedAddress), [selectedAddress]);
    const theme = useTheme();
    const category = useMemo(() => {
        if (hasInvalidAddressCategory(selectedAddress)) {
            return selectedAddress?.addressCategory;
        }
        return selectedAddress?.userIntentAddressCategory;
    }, [selectedAddress]);

    useEffectOnce(() => {
        onImpressionCartHeaderContent();
    });

    const onDropdownClick = useCallback(() => {
        if (!isEmpty(preOrderDataInfo)) {
            if (userLoggedIn === false) {
                return;
            }
        }
        onAddressDropdownClick?.();
        onClickCartHeaderDropdown();
    }, [onAddressDropdownClick, onClickCartHeaderDropdown, userLoggedIn, preOrderDataInfo]);

    const { headerTextColor, titleTextColor, titleTextVariant } = getToingHeaderTextStyles(
        isRtbXpEnabled,
        preOrderDataInfo,
    );
    const slaText = useMemo(() => {
        const sla = selectedAddress?.sla_options?.find((sla) => sla.type === selectedAddress?.selected_sla_option);

        const slaText = getSlaText(sla);
        let addressAnnotation: string;
        if (hasInvalidAddressCategory(selectedAddress)) {
            addressAnnotation = getHeaderAddressAnnotationText(selectedAddress, category);
        } else {
            addressAnnotation =
                selectedAddress?.annotation || getHeaderAddressAnnotationText(selectedAddress, category);
        }

        if (!isEmpty(preOrderDataInfo)) {
            return null;
        }

        if (isEmpty(slaText)) {
            return addressAnnotation;
        }
        return format(SLA_TEXT_FORMAT, slaText, addressAnnotation);
    }, [selectedAddress, category, preOrderDataInfo]);

    useEffectOnce(() => {
        if (!isEmpty(preOrderDataInfo)) {
            onImpressionSla?.();
        }
    });

    const preOrderDeliveryInfo = useMemo(() => getPreOrderDeliveryInfo(preOrderDataInfo), [preOrderDataInfo]);

    const preOrderTextColor = preOrderDataInfo?.text_color as keyof IColors | undefined;

    const slaAnnotationHtml = useMemo(() => formatCartHeaderAnnotationHtml(slaText), [slaText]);

    const showCheveron = useMemo(() => {
        if (isEmpty(preOrderDataInfo)) {
            return Boolean(selectedAddress);
        }
        return Boolean(userLoggedIn) && !isEmpty(selectedAddress);
    }, [userLoggedIn, selectedAddress, preOrderDataInfo]);

    const renderAddressAndSla = useMemo(() => {
        return (
            <>
                <AnnotationContainerStyled>
                    {preOrderDeliveryInfo && (
                        <>
                            <Text color={preOrderTextColor} variant="V2.body2.neutral.medium">
                                {preOrderDeliveryInfo}
                            </Text>
                            <ToingHeaderSeparatorStyled
                                color="border_Subtle_Secondary"
                                variant="V2.body3.neutral.regular"
                            >
                                |
                            </ToingHeaderSeparatorStyled>
                        </>
                    )}
                    <DeliveryAddressIcon
                        category={category}
                        showAddressNudgeIcon={showAddressNudgeIcon}
                        iconColor={headerTextColor}
                    />
                    <Text
                        data-testid={COMMON_HEADER_TEST_IDS.ADDRESS_ANNOTATION_TEXT}
                        color={headerTextColor}
                        variant="V2.body3.neutral.regular"
                        dangerouslySetInnerHTML={{ __html: slaAnnotationHtml }}
                    />
                </AnnotationContainerStyled>
                <AddressInfoContainerStyled>
                    {isEmpty(preOrderDataInfo) && (
                        <ToingHeaderSeparatorStyled color={headerTextColor} variant="V2.body3.neutral.regular">
                            |
                        </ToingHeaderSeparatorStyled>
                    )}
                    <AddressInfoStyled variant="V2.body3.neutral.medium" color={headerTextColor}>
                        {addressInfo}
                    </AddressInfoStyled>
                </AddressInfoContainerStyled>
            </>
        );
    }, [
        preOrderDeliveryInfo,
        preOrderTextColor,
        category,
        showAddressNudgeIcon,
        headerTextColor,
        slaAnnotationHtml,
        preOrderDataInfo,
        addressInfo,
    ]);

    const renderTitle = useMemo(() => {
        return (
            <TitleTextStyled color={titleTextColor} variant={titleTextVariant}>
                {restaurantName}
            </TitleTextStyled>
        );
    }, [restaurantName, titleTextColor, titleTextVariant]);

    const renderSubtitle = useMemo(() => {
        if (!isEmpty(preOrderDataInfo)) {
            if (userLoggedIn === false) {
                return (
                    <Text color="text_High_Emphasis" variant="V2.body2.neutral.bold">
                        {TEXTS.LOGIN_TO_SEE_ADDRESS}
                    </Text>
                );
            }

            if (userLoggedIn === true && isEmpty(selectedAddress)) {
                return (
                    <Text color="text_High_Emphasis" variant="V2.body2.neutral.bold">
                        {TEXTS.ADD_NEW_ADDRESS}
                    </Text>
                );
            }

            if (!isEmpty(selectedAddress)) {
                return renderAddressAndSla;
            }

            return null;
        }
        if (selectedAddress) {
            return renderAddressAndSla;
        }
    }, [preOrderDataInfo, userLoggedIn, selectedAddress, renderAddressAndSla]);

    return (
        <ContainerStyled>
            <CartHeaderContentContainer
                isToing={isToingFlow()}
                hasStamp={hasStamp}
                isPreOrder={!isEmpty(preOrderDataInfo)}
            >
                <ContentStyled $isRtbXpEnabled={isRtbXpEnabled}>
                    <TitleStyled
                        data-testid={COMMON_HEADER_TEST_IDS.RESTAURANT_NAME}
                        $isPreOrderEnabled={!isEmpty(preOrderDataInfo)}
                    >
                        {renderTitle}
                    </TitleStyled>
                    <SubtitleStyled data-testid={COMMON_HEADER_TEST_IDS.DELIVERY_ADDRESS} onClick={onDropdownClick}>
                        {renderSubtitle}
                    </SubtitleStyled>
                </ContentStyled>

                {showCheveron && (
                    <AddressIconStyled
                        data-testid={COMMON_HEADER_TEST_IDS.RIGHT_ICON}
                        aria-label={ACCESSIBILITY_TEXTS.CHANGE_ADDRESS}
                        onClick={onDropdownClick}
                    >
                        <ChevronRightIconStyled
                            strokeOpacity={0.7}
                            strokeWidth={2}
                            strokeColor={
                                isRtbXpEnabled
                                    ? theme.colors[theme.colorMode].text_Low_Emphasis
                                    : theme.colors[theme.colorMode].text_inverse_High_Emphasis
                            }
                        />
                    </AddressIconStyled>
                )}
            </CartHeaderContentContainer>
        </ContainerStyled>
    );
};

export default memo(ToingHeaderContent);
