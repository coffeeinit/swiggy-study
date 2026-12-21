// deps
import React, { useMemo, memo, useCallback, useState } from "react";

// internal-deps
import {
    DeliverySpeedDetail,
    IStressComms,
    MenuItemsCalloutInfo,
    MROChildCart,
    Option,
    UserAddress,
    KNOW_MORE_SELF_DELIVERY,
    HeaderSlaStyle,
} from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types";

// helpers
import { getMROChildCartRestaurantName, getSelectedSlaFromSlaOptions } from "@cart-ui/helpers/Mro";
import { getSlaText } from "@cart-ui/helpers/DeliverySpeed";
import { isQuickCheckoutFlow } from "@swiggy-private/checkout-core";

// components
import { ExpressIcon } from "../../delivery-options/icons";
import HalfCardWidget from "../../menu-items-callout/components/half-card-widget/HalfCardWidget";
import DeliveryHalfCard from "./DeliveryHalfCard";
import { Separator } from "./Separator";
import RestaurantImage from "./RestaurantImage";

// types
import { DeliverySpeedOptionProps } from "../../delivery-options/types";

// styles
import {
    CartHeaderWrapper,
    HeaderIdentityRow,
    CommsText,
    ExpressIconWrapper,
    ImageWrapper,
    NameWrapper,
    RxNameText,
    SeparatorWrapper,
    LexusSlaPill,
    HeaderSlaLottie,
    StyledText,
    TriggerTextContainer,
} from "../styles";
import { RX_NAME_IMAGE_SIZE, SELF_DELIVERY_METHOD_LABEL } from "@cart-ui/constants/MROCart";

interface SlaIconProps {
    isCartV3: boolean;
    iconId?: string;
    type?: string;
    highlightColor?: string;
    selected?: boolean;
    disabled?: boolean;
}

const SlaIcon = ({ isCartV3, iconId, type, highlightColor, selected, disabled }: SlaIconProps) => {
    if (isCartV3 && !isEmpty(iconId)) {
        return (
            <Image
                cloudinaryId={iconId}
                alt=""
                width={"8px"}
                height={"12px"}
                customBackground={{ light: "", dark: "" }}
            />
        );
    }

    return (
        <ExpressIconWrapper>
            <ExpressIcon type={type} highlightColor={highlightColor} selected={selected} disabled={disabled} />
        </ExpressIconWrapper>
    );
};

const SlaLabel = ({
    isCartV3,
    slaStyle,
    lottieSlot,
    ...textProps
}: React.ComponentProps<typeof StyledText> & {
    isCartV3: boolean;
    slaStyle?: HeaderSlaStyle;
    lottieSlot?: React.ReactNode;
}) => {
    if (!isEmpty(lottieSlot)) {
        return <HeaderSlaLottie onClick={textProps.onClick}>{lottieSlot}</HeaderSlaLottie>;
    }

    if (isCartV3) {
        return <LexusSlaPill style={slaStyle as React.CSSProperties} {...textProps} />;
    }

    return <StyledText {...textProps} />;
};

interface MRORxCardHeaderProps extends Pick<
    DeliverySpeedOptionProps,
    "setShowM2ChalfcardOnClick" | "impressionExpressBuyBlckNudge" | "clickExpressBuyBlckNudge"
> {
    cart: MROChildCart;
    deliverySpeedWidgetInfoV2: {
        options: Option[];
        optInText?: string;
        slaComms?: IStressComms;
    };
    onDeliverySpeedItemClick: (item: DeliverySpeedDetail, fromHalfCard?: boolean, text?: string) => void;
    hideDeliverySpeedCrouton: VoidFunction;
    selectedSlaOption: DeliverySpeedDetail | undefined;
    deliverySpeedCroutonText?: string;
    deliverySpeedCroutonSubText?: string;
    deliverySpeedCroutonIcon?: string;
    onCroutonClick: VoidFunction;
    onCroutonLoad: VoidFunction;
    onOptInWidgetClick: (optInValue: boolean) => void;
    selectedAddress?: UserAddress;
    calloutInfo?: {
        isAvailable: boolean;
        info?: Partial<MenuItemsCalloutInfo>;
    };
    hasMroCartError?: boolean;
    showHeaderSla?: boolean;
    isAddressSelected?: boolean;
    goToMenu: (restaurantId?: string | number) => void;
    isCartV3?: boolean;
    headerSlaLottieSlot?: React.ReactNode;
}

const MRORxCardHeader = ({
    cart,
    deliverySpeedWidgetInfoV2,
    onDeliverySpeedItemClick,
    selectedSlaOption,
    onOptInWidgetClick,
    selectedAddress,
    calloutInfo,
    hasMroCartError,
    showHeaderSla = true,
    isAddressSelected,
    goToMenu,
    setShowM2ChalfcardOnClick,
    impressionExpressBuyBlckNudge,
    clickExpressBuyBlckNudge,
    isCartV3 = false,
    headerSlaLottieSlot,
}: MRORxCardHeaderProps) => {
    const selectedSlaFromSlaOptions = useMemo(() => {
        return getSelectedSlaFromSlaOptions(deliverySpeedWidgetInfoV2.options, selectedSlaOption);
    }, [deliverySpeedWidgetInfoV2.options, selectedSlaOption]);
    const rxName = getMROChildCartRestaurantName(cart);
    const [showMenuItemCalloutHalfCard, setShowMenuItemCalloutHalfCard] = useState(false);
    const [showSLAHalfCard, setShowSLAHalfCard] = useState(false);
    const [currentSla, setCurrentSla] = useState<Option | undefined>(selectedSlaFromSlaOptions);

    const isSelfDelivery = cart.isRestaurantSelfDeliveryV2Enabled === true;

    const { delivery_type_opt_in: deliveryTypeOptIn } = selectedAddress || {};

    const openHalfCard = useCallback(() => {
        if (isSelfDelivery || isEmpty(deliverySpeedWidgetInfoV2.options)) return;
        setCurrentSla(selectedSlaFromSlaOptions);
        setShowSLAHalfCard(true);
    }, [isSelfDelivery, deliverySpeedWidgetInfoV2.options, selectedSlaFromSlaOptions]);

    // P1: delivery_delay_message (OTP/bulk), P2: static self-delivery label
    // P0 (menu_items_callout) is rendered separately below with half-card support
    let subHeaderMessage = "";
    if (!calloutInfo?.isAvailable) {
        if (!isEmpty(deliverySpeedWidgetInfoV2.slaComms?.slaText)) {
            subHeaderMessage = deliverySpeedWidgetInfoV2.slaComms?.slaText ?? "";
        } else if (isSelfDelivery) {
            subHeaderMessage = SELF_DELIVERY_METHOD_LABEL;
        }
    }

    const shouldShowSubHeaderMessage = useMemo(() => {
        if (calloutInfo?.isAvailable || isEmpty(subHeaderMessage)) {
            return false;
        }
        if (isCartV3 && !isSelfDelivery) {
            return false;
        }
        return true;
    }, [calloutInfo?.isAvailable, subHeaderMessage, isCartV3, isSelfDelivery]);

    const bottomMessagePresent = useMemo(() => {
        return (
            calloutInfo?.isAvailable ||
            shouldShowSubHeaderMessage ||
            !isEmpty(calloutInfo?.info?.otp_callout_message)
        );
    }, [shouldShowSubHeaderMessage, calloutInfo?.isAvailable, calloutInfo?.info?.otp_callout_message]);

    const rxClickHandler = useCallback(() => {
        if (isQuickCheckoutFlow()) {
            return;
        }
        goToMenu(cart?.restaurant_details?.id);
    }, [cart?.restaurant_details?.id, goToMenu]);

    const calloutVariant = isCartV3 ? "V2.body3.neutral.regular" : "V2.overline.neutral.regular";
    const imageHeight = RX_NAME_IMAGE_SIZE.height;
    const imageWidth = RX_NAME_IMAGE_SIZE.width;

    const restaurantImage = (
        <ImageWrapper
            isMarginTop={!isCartV3 && bottomMessagePresent}
            height={imageHeight}
            width={imageWidth}
            onClick={rxClickHandler}
        >
            <RestaurantImage cart={cart} height={imageHeight} width={imageWidth} alt={rxName} />
        </ImageWrapper>
    );

    const restaurantName = (
        <RxNameText
            variant={isCartV3 ? "V2.body2.neutral.bold" : "V2.body1.neutral.bold"}
            color={isCartV3 ? "text_Highest_Emphasis" : "text_High_Emphasis"}
            maxLines={1}
            bottomMessagePresent={isCartV3 || bottomMessagePresent}
            onClick={rxClickHandler}
        >
            {rxName}
        </RxNameText>
    );

    const calloutContent = (
        <>
            {calloutInfo?.isAvailable && (
                <div>
                    <CommsText variant={calloutVariant} color="text_Low_Emphasis">
                        {calloutInfo?.info?.message}{" "}
                        <TriggerTextContainer
                            variant={calloutVariant}
                            color="text_Low_Emphasis"
                            hideBorder={isCartV3}
                            onClick={() => setShowMenuItemCalloutHalfCard(true)}
                            data-testid={KNOW_MORE_SELF_DELIVERY}
                        >
                            {calloutInfo?.info?.half_card_trigger_text}
                        </TriggerTextContainer>
                    </CommsText>
                    <HalfCardWidget
                        showHalfCard={showMenuItemCalloutHalfCard}
                        halfCardInfo={calloutInfo?.info?.half_card_info}
                        onClose={() => setShowMenuItemCalloutHalfCard(false)}
                    />
                </div>
            )}
            {!calloutInfo?.isAvailable && !isEmpty(calloutInfo?.info?.otp_callout_message) && (
                <Text variant={calloutVariant} color="text_Low_Emphasis">
                    {calloutInfo?.info?.otp_callout_message}
                </Text>
            )}
            {shouldShowSubHeaderMessage && (
                <Text variant={calloutVariant} color="text_Low_Emphasis">
                    {subHeaderMessage}
                </Text>
            )}
        </>
    );

    const slaContent = hasMroCartError ? (
        <Text variant="V2.overline.neutral.medium" color="IG_Primary">
            {cart?.statusMessage}
        </Text>
    ) : (
        showHeaderSla &&
        !isEmpty(isAddressSelected) && (
            <SlaLabel
                isCartV3={isCartV3 && !isEmpty(selectedSlaFromSlaOptions?.headerSla)}
                slaStyle={selectedSlaFromSlaOptions?.headerSla?.style}
                lottieSlot={headerSlaLottieSlot}
                variant="V2.body3.neutral.medium"
                textColor={selectedSlaFromSlaOptions?.meta?.highlightColor as keyof IColors}
                onClick={openHalfCard}
            >
                <SlaIcon
                    isCartV3={isCartV3 && !isEmpty(selectedSlaFromSlaOptions?.headerSla)}
                    iconId={selectedSlaFromSlaOptions?.headerSla?.icon}
                    type={selectedSlaOption?.type}
                    highlightColor={selectedSlaFromSlaOptions?.meta?.highlightColor}
                    selected={selectedSlaFromSlaOptions?.option === selectedSlaOption?.type}
                    disabled={selectedSlaFromSlaOptions?.isDisabled}
                />
                {getSlaText(selectedSlaOption)}
            </SlaLabel>
        )
    );
    return (
        <>
            <CartHeaderWrapper isAlignCenter={bottomMessagePresent} isCartV3>
                <HeaderIdentityRow>
                    {restaurantImage}
                    <NameWrapper>{restaurantName}</NameWrapper>
                    {slaContent}
                </HeaderIdentityRow>
                {bottomMessagePresent && calloutContent}
            </CartHeaderWrapper>
            <SeparatorWrapper>
                <Separator />
            </SeparatorWrapper>
            <DeliveryHalfCard
                cart={cart}
                deliverySpeedWidgetInfoV2={deliverySpeedWidgetInfoV2}
                onDeliverySpeedItemClick={onDeliverySpeedItemClick}
                selectedSlaOption={selectedSlaOption}
                onOptInWidgetClick={onOptInWidgetClick}
                deliveryTypeOptIn={deliveryTypeOptIn}
                currentSla={currentSla}
                isHalfCardOpen={showSLAHalfCard}
                setCurrentSla={setCurrentSla}
                setIsHalfCardOpen={setShowSLAHalfCard}
                setShowM2ChalfcardOnClick={setShowM2ChalfcardOnClick}
                impressionExpressBuyBlckNudge={impressionExpressBuyBlckNudge}
                clickExpressBuyBlckNudge={clickExpressBuyBlckNudge}
            />
        </>
    );
};

export default memo(MRORxCardHeader);
