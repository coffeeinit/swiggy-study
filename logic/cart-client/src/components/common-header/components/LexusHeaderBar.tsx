import React, { memo, useMemo } from "react";
import { default as ArrowBack } from "@swiggy-private/dls-web-icons/dist/web/generic/arrowBack/20";
import { default as ChevronDown } from "@swiggy-private/dls-web-icons/dist/web/generic/chevronDown/12";
import { default as HomeIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/homeFilled/16";
import { default as WorkIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/workFilled/16";
import { default as LocationIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/locationFilled/16";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import { getAddressInfo } from "@swiggy-private/core-ui";
import { ADDRESS_CATEGORIES } from "@swiggy-private/core-types";
import { COMMON_HEADER_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { UserAddress } from "@swiggy-private/cart-types";
import { getHeaderAddressAnnotationText } from "@swiggy-private/cart-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { SavingsPillWidgetWrapper } from "@cart-client/components/savings-pill-widget";

import {
    AddressButton,
    AddressLine,
    AddressText,
    AddressTitleRow,
    BackButton,
    Bar,
    ChevronSlot,
    SavingsSlot,
} from "./LexusHeaderBar.style";

interface LexusHeaderBarProps {
    onBack: VoidFunction;
    selectedAddress?: UserAddress | null;
    onAddressDropdownClick?: () => void;
}

const isInvalidAddressIntent = (address?: UserAddress | null): boolean =>
    isEmpty(address?.userIntentAddressCategory) ||
    address?.userIntentAddressCategory === ADDRESS_CATEGORIES.ADDRESS_CATEGORY_INVALID;

const getAddressAnnotation = (selectedAddress?: UserAddress | null, fallbackAnnotation?: string): string => {
    if (isEmpty(selectedAddress)) {
        return "Checkout";
    }

    if (isInvalidAddressIntent(selectedAddress)) {
        return fallbackAnnotation || "";
    }

    return selectedAddress?.annotation || fallbackAnnotation || "";
};

const getAddressCategoryIcon = (category?: number) => {
    switch (category) {
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_HOME:
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_FRIENDS_AND_FAMILY:
            return HomeIcon;
        case ADDRESS_CATEGORIES.ADDRESS_CATEGORY_WORK:
            return WorkIcon;
        default:
            return LocationIcon;
    }
};

const LexusHeaderBar = ({
    onBack,
    selectedAddress,
    onAddressDropdownClick,
}: LexusHeaderBarProps): React.ReactElement => {
    const address = useMemo(() => {
        const category = isInvalidAddressIntent(selectedAddress)
            ? selectedAddress?.addressCategory
            : selectedAddress?.userIntentAddressCategory;
        const fallbackAnnotation = getHeaderAddressAnnotationText(selectedAddress, category);

        return {
            line: getAddressInfo(selectedAddress),
            icon: getAddressCategoryIcon(category),
            annotation: getAddressAnnotation(selectedAddress, fallbackAnnotation),
        };
    }, [selectedAddress]);

    const hasSelectedAddress = !isEmpty(selectedAddress);

    return (
        <Bar data-testid={COMMON_HEADER_TEST_IDS.CART_HEADER}>
            <BackButton
                type="button"
                onClick={onBack}
                data-testid={COMMON_HEADER_TEST_IDS.BACK_BUTTON}
                aria-label="Back"
            >
                <GenericIcon Icon={ArrowBack} fillColor="text_High_Emphasis" strokeColor="text_High_Emphasis" />
            </BackButton>
            <AddressButton
                type="button"
                onClick={hasSelectedAddress ? onAddressDropdownClick : undefined}
                $isClickable={hasSelectedAddress}
                data-testid={COMMON_HEADER_TEST_IDS.DELIVERY_ADDRESS}
            >
                <AddressTitleRow>
                    {!isEmpty(selectedAddress) && <GenericIcon Icon={address.icon} fillColor="text_High_Emphasis" />}
                    <AddressText variant="V2.body2.neutral.bold" color="text_High_Emphasis">
                        {address.annotation}
                    </AddressText>
                </AddressTitleRow>
                {!isEmpty(address.line) && (
                    <AddressLine>
                        <AddressText variant="V2.body3.neutral.regular" color="text_Low_Emphasis">
                            {address.line}
                        </AddressText>
                        <ChevronSlot>
                            <GenericIcon
                                Icon={ChevronDown}
                                fillColor="text_Low_Emphasis"
                                strokeColor="text_Low_Emphasis"
                            />
                        </ChevronSlot>
                    </AddressLine>
                )}
            </AddressButton>
            <SavingsSlot>
                <SavingsPillWidgetWrapper />
            </SavingsSlot>
        </Bar>
    );
};

export default memo(LexusHeaderBar);
