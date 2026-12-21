import React, { memo, useMemo } from "react";
import {
    Option,
    InfoWrapper,
    TextDivider,
    Flex,
    Sla,
    TextNoWrap,
    IconWrapper,
    DeliveryOptionHeaderContainer,
} from "./styles";
import { getDeliveryOptionA11yLabel, getOptionStyles } from "./helpers";
import { DeliveryOptionProps } from "./types";
import DeliverySpeedPointContainer from "@cart-ui/components/delivery-speed/components/delivery-speed-point-container";
import DeliverySpeedOfferInfo from "@cart-ui/components/delivery-speed/components/deliver-speed-offer-info";
import PriceBlock from "./components/price-block";
import OptionCallout from "./components/option-callout";
import {
    getDeliverySpeedItemDataTestId,
    getDeliverySpeedItemSubheadingTestId,
    getSlaText,
    interpolateSlaRangeInDeliveryOptionHeading,
    isLastOptionWithOneSla,
    getDeliverySpeedItemIconDataTestId,
} from "@cart-ui/helpers/DeliverySpeed";
import { DeliverySpeedDetail } from "@swiggy-private/cart-types";
import { DELIVERY_SPEED_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { ExpressIcon } from "./icons";
import Banner from "./Banner";
import { isEmpty } from "@swiggy-private/js-utils";
import { replaceText } from "@swiggy-private/core-ui";
import {
    GlobalHeaderState,
    isDWebPlatform,
    isMROFlow,
    isToingFlow,
    SwgyHeaderKeysList,
} from "@swiggy-private/checkout-core";
import styles from "../delivery-speed/styles/DeliverySpeed.scss";

function DeliveryOption({
    selected,
    heading,
    headingInfo,
    subHeading,
    isDisabled,
    meta,
    slaData,
    option,
    isLastOption,
    isFirstOption,
    bannerData,
    onClick,
    setShowM2ChalfcardOnClick,
    impressionExpressBuyBlckNudge,
    clickExpressBuyBlckNudge,
    offerInfo,
    onOfferTimerEnds,
    impressionDeliveryTypeOffer,
    impressionDeliveryTypeOfferExpired,
    deliverySpeedWithIcon,
    priceInfo,
    callout,
    impressionDeliverySpeedCallout,
    suppressOptionTopBorder,
    isCodSla,
    isCartV3,
}: DeliveryOptionProps) {
    const { showShimmer = false, tooltipData = {}, highlightColor, headingInfoColor } = meta || {};

    const { headingVariant, headingColor, slaColor, slaVariant, subHeadingVariant, subHeadingColor } = useMemo(
        () => getOptionStyles(selected, isDisabled, highlightColor, isCartV3),
        [selected, isDisabled, highlightColor, isCartV3],
    );

    const slaText = useMemo(() => getSlaText(slaData, isCodSla), [slaData, isCodSla]);

    const resolvedHeading = useMemo(
        () => interpolateSlaRangeInDeliveryOptionHeading(heading, slaText),
        [heading, slaText],
    );

    const headingWithInlineMedia = useMemo(() => replaceText(resolvedHeading, styles.toingBoltLogo), [resolvedHeading]);

    const ariaLabel = useMemo(
        () =>
            getDeliveryOptionA11yLabel({
                option: resolvedHeading,
                selected,
                isDisabled,
                sla: slaText,
                savings: headingInfo,
                disabledText: subHeading,
            }),
        [resolvedHeading, selected, isDisabled, slaText, headingInfo, subHeading],
    );

    const deliverySpeedItemDataTestId = useMemo(() => {
        return getDeliverySpeedItemDataTestId(slaData as DeliverySpeedDetail, Boolean(selected));
    }, [selected, slaData]);

    const deliverySpeedItemSubheadingTestId = useMemo(() => {
        return getDeliverySpeedItemSubheadingTestId({
            type: slaData?.type,
            heading,
            subHeading,
            isDisabled,
            isLastOption,
        });
    }, [heading, isDisabled, isLastOption, slaData?.type, subHeading]);

    const deliveryIconAsHeading = useMemo(() => {
        return !isEmpty(deliverySpeedWithIcon) ? replaceText(deliverySpeedWithIcon, "", true) : null;
    }, [deliverySpeedWithIcon]);

    const deliverySpeedItemIconDataTestId = useMemo(() => {
        return getDeliverySpeedItemIconDataTestId(slaData as DeliverySpeedDetail);
    }, [slaData]);

    const isDweb = isDWebPlatform(GlobalHeaderState.getHeader(SwgyHeaderKeysList.platform) || "");

    return (
        <>
            <Option
                tabIndex={0}
                role="button"
                aria-label={ariaLabel}
                isLastOption={isLastOption}
                isFirstOption={isFirstOption}
                isDisabled={isDisabled}
                suppressOptionTopBorder={suppressOptionTopBorder}
                onClick={onClick}
                data-testid={deliverySpeedItemDataTestId}
                isMRO={isMROFlow()}
                isCartV3={isCartV3}
            >
                <InfoWrapper
                    aria-hidden="true"
                    topMarginRequired={isLastOptionWithOneSla({ heading, subHeading, isDisabled, isLastOption })}
                >
                    <DeliveryOptionHeaderContainer>
                        {!isEmpty(deliveryIconAsHeading) ? (
                            <IconWrapper data-testid={deliverySpeedItemIconDataTestId}>
                                {deliveryIconAsHeading}
                            </IconWrapper>
                        ) : (
                            <Flex>
                                <TextNoWrap
                                    data-testid={DELIVERY_SPEED_WIDGET_TEST_IDS.DELIVERY_SPEED_ITEM_HEADING}
                                    variant={headingVariant}
                                    color={headingColor}
                                >
                                    {headingWithInlineMedia}
                                </TextNoWrap>
                                <ExpressIcon
                                    type={option}
                                    selected={selected}
                                    disabled={isDisabled}
                                    highlightColor={highlightColor}
                                />
                                {headingInfo && (
                                    <Flex>
                                        <TextDivider
                                            color={isDisabled ? "text_disabled" : "text_Low_Emphasis"}
                                            variant="V2.body3.neutral.regular"
                                        >
                                            |
                                        </TextDivider>

                                        <DeliverySpeedPointContainer
                                            text={headingInfo}
                                            shimmer={showShimmer}
                                            tooltipData={tooltipData}
                                            highlightColor={headingInfoColor}
                                        />
                                    </Flex>
                                )}
                            </Flex>
                        )}
                        {!isEmpty(priceInfo) ? (
                            <PriceBlock priceInfo={priceInfo} />
                        ) : (
                            !isToingFlow() &&
                            slaText && (
                                <Sla aria-hidden="true" color={slaColor} variant={slaVariant}>
                                    {slaText}
                                </Sla>
                            )
                        )}
                    </DeliveryOptionHeaderContainer>
                    {subHeading && (
                        <TextNoWrap
                            variant={subHeadingVariant}
                            color={subHeadingColor}
                            data-testid={deliverySpeedItemSubheadingTestId}
                        >
                            {subHeading}
                        </TextNoWrap>
                    )}
                </InfoWrapper>

                {!isEmpty(offerInfo) && !isEmpty(offerInfo?.offerMessage) && (
                    <DeliverySpeedOfferInfo
                        offerInfo={offerInfo}
                        onTimeEnd={onOfferTimerEnds}
                        impressionDeliveryTypeOffer={impressionDeliveryTypeOffer}
                        impressionDeliveryTypeOfferExpired={impressionDeliveryTypeOfferExpired}
                    />
                )}
                {!isDweb && (
                    <Banner
                        bannerData={bannerData}
                        slaData={slaData}
                        setShowM2ChalfcardOnClick={setShowM2ChalfcardOnClick}
                        impressionExpressBuyBlckNudge={impressionExpressBuyBlckNudge}
                        clickExpressBuyBlckNudge={clickExpressBuyBlckNudge}
                        headingInfo={headingInfo}
                    />
                )}
                {!isEmpty(callout) && (
                    <OptionCallout callout={callout} impressionDeliverySpeedCallout={impressionDeliverySpeedCallout} />
                )}
            </Option>
        </>
    );
}

export default memo(DeliveryOption);
