import React, { memo, ReactElement, useCallback, useEffect, useRef } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { SpriteIconWeb } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb";
import { useDlsHaptics, VibrateAmplitudeTypes } from "@swiggy-private/dls-web-common/dist/components/HapticsProvider";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import { PAYMENT_METHOD_SLICERS_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { isEmpty } from "@swiggy-private/js-utils";

import { SLICER_LOGO_CLOUDINARY_WIDTH, SLICER_LOGO_HEIGHT } from "@cart-ui/constants/CouponListing";
import {
    buildPaymentSlicerImpressionEntries,
    getSlicerColors,
    getSlicerLogo,
} from "@cart-ui/helpers/PaymentMethodSlicers";
import type { PaymentMethodSlicersProps, ThemeColors } from "@cart-ui/interfaces/CouponListing";
import { SlicerChip, SlicerIcon, SlicerLogo, SlicersScrollRow } from "./styles";

function PaymentMethodSlicers({
    tabs,
    selectedIds,
    onSlicerClick,
    onSlicersImpression,
}: PaymentMethodSlicersProps): ReactElement | null {
    const theme = useTheme();
    const haptics = useDlsHaptics();
    const themeColors: ThemeColors = theme.colors[theme.colorMode];
    const hasFiredSlicersImpression = useRef(false);

    useEffect(() => {
        if (!onSlicersImpression || hasFiredSlicersImpression.current || isEmpty(tabs)) {
            return;
        }
        hasFiredSlicersImpression.current = true;
        onSlicersImpression(buildPaymentSlicerImpressionEntries(tabs, selectedIds));
    }, [onSlicersImpression, selectedIds, tabs]);

    const onClick = useCallback(
        (tabId: string) => {
            haptics?.triggerHaptic?.(VibrateAmplitudeTypes.WEAK);
            onSlicerClick(tabId);
        },
        [haptics, onSlicerClick],
    );

    if (isEmpty(tabs)) {
        return null;
    }

    return (
        <SlicersScrollRow role="group">
            {tabs.map((tab) => {
                const isSelected = !tab.disabled && selectedIds.includes(tab.id);
                const { bgColor, borderColor, textColor } = getSlicerColors(tab, isSelected, themeColors);
                const logo = getSlicerLogo(tab, isSelected);
                return (
                    <SlicerChip
                        key={tab.id}
                        type="button"
                        aria-pressed={isSelected}
                        aria-disabled={tab.disabled}
                        disabled={tab.disabled}
                        bgColor={bgColor}
                        borderColor={borderColor}
                        hasShadow={!tab.disabled && !isSelected}
                        onClick={() => onClick(tab.id)}
                    >
                        {logo && (
                            <SlicerIcon position="leading">
                                <SlicerLogo
                                    cloudinaryId={logo}
                                    cloudinaryWidth={SLICER_LOGO_CLOUDINARY_WIDTH}
                                    alt=""
                                    height={SLICER_LOGO_HEIGHT}
                                    width="auto"
                                />
                            </SlicerIcon>
                        )}
                        <Text variant="V2.body2.neutral.regular" color={textColor}>
                            {tab.title}
                        </Text>
                        {isSelected && (
                            <SlicerIcon
                                position="trailing"
                                aria-hidden
                                data-testid={PAYMENT_METHOD_SLICERS_TEST_IDS.CLOSE_ICON}
                            >
                                <SpriteIconWeb iconName="close12" fillColor={textColor} />
                            </SlicerIcon>
                        )}
                    </SlicerChip>
                );
            })}
        </SlicersScrollRow>
    );
}

export default memo(PaymentMethodSlicers);
