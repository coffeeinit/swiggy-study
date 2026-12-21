// deps
import React, { useCallback, useMemo } from "react";

// internal-deps
import {
    TDSuccessCardType,
    GenericTDSuccessCardType,
    DelightPopupImpressionContextData,
    TitleEmphasisTDSuccessCardType,
} from "@swiggy-private/cart-types";
import { DialogHOC, extractImageConfigFromString, format, isEmpty, useEffectOnce } from "@swiggy-private/core-ui";
import { isCartV3Flow } from "@swiggy-private/checkout-core";

// constants
import { TEXTS } from "@cart-ui/constants";
import { DELIGHT_POPUP_TEST_IDS } from "@swiggy-private/cart-test-ids";

// styles
import {
    Container,
    ContentContainer,
    CTAContainer,
    SavingsText,
    StyledGenericIcon,
    SubText,
    UnderUtilisationCallout,
    Title,
    ImageContainer,
} from "./styles";

// components
import DelightPopupTimer from "./DelightPopupTimer";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { default as ClearLightIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/clearLight/24";
import { SuperButton } from "@swiggy-private/dls-web-core/dist/components/SuperButton";
import { TextButton } from "@swiggy-private/dls-web-core/dist/components/TextButton";

// helpers
import { getUnderUtilisationText } from "@cart-ui/helpers/Coupon";
import { getSubTextVariantAndColor, isRewardCashBurnDelightPopup } from "@cart-ui/helpers/DelightPopup";
import { DelightPopupProps } from "./types";

export type { DelightPopupProps };

const DelightPopup: React.FC<DelightPopupProps> = ({
    data,
    closeModal,
    onImpressionDelightPopup,
    onClickCloseDelightPopup,
    onClickCtaDelightPopup,
    isToingCart,
    isJioHotstarFlow,
}: DelightPopupProps) => {
    const isCartV3 = isCartV3Flow();
    const isPHCallout = data.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_POCKET_HERO;
    const isDeliveryCallout = data.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_DELIVERY;
    // Delivery uses the same layout / SuperButton CTA as Pocket Hero
    const isPHStyleCallout = isPHCallout || isDeliveryCallout;
    const isDealRush = data.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_DEAL_RUSH;
    const isLootDeal = data.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_TOING_LOOT_DEAL;
    const isFreeCashOptIn = data.td_success_card_type === TDSuccessCardType.OFFER_CARD_TYPE_OPT_IN_REWARD_OFFER;
    const isRewardCashBurnPopup = isRewardCashBurnDelightPopup(data.td_success_card_type);
    const isGenericDelightPopup =
        !!data.td_success_card_type && GenericTDSuccessCardType.includes(data.td_success_card_type);
    const isTitleEmphasisDelightPopup =
        !!data.td_success_card_type && TitleEmphasisTDSuccessCardType.includes(data.td_success_card_type);
    const { width, height, cloudinaryId } = useMemo(() => {
        if (isEmpty(data.logo_id)) return { width: undefined, height: undefined, cloudinaryId: undefined };
        return (
            extractImageConfigFromString(data.logo_id) || {
                width: undefined,
                height: undefined,
                cloudinaryId: data.logo_id,
            }
        );
    }, [data.logo_id]);
    const hasBadge = !isEmpty(data.logo_id) && !isEmpty(width) && !isEmpty(height);
    const delightSavingsText = isPHStyleCallout ? data.savings : format(TEXTS.INSTANT_OFF, data.savings);
    const underUtilisationText = getUnderUtilisationText(data.extra_savings_callout);
    const popupCtaColor = data.cta?.color;
    const usesTextButtonCta = isGenericDelightPopup || isTitleEmphasisDelightPopup || isDealRush;
    const popupSubtitle = useMemo(() => format(data.subtitle, data.savings), [data.savings, data.subtitle]);
    const rewardCashBurnContext = useMemo(
        () => (isRewardCashBurnPopup ? { savings: data.savings, cashbackPercentage: data?.cashbackPercentage } : {}),
        [isRewardCashBurnPopup, data.savings, data?.cashbackPercentage],
    );
    const delightPopupMsg = useMemo(
        () => (isFreeCashOptIn ? delightSavingsText : popupSubtitle),
        [isFreeCashOptIn, delightSavingsText, popupSubtitle],
    );
    const analyticsContextData = useMemo(
        (): DelightPopupImpressionContextData => ({
            isPHCallout: isPHStyleCallout,
            isDealRush,
            isLootDeal,
            cardType: data?.td_success_card_type,
            msg: delightPopupMsg,
            ...rewardCashBurnContext,
        }),
        [isPHStyleCallout, isDealRush, isLootDeal, data?.td_success_card_type, delightPopupMsg, rewardCashBurnContext],
    );

    useEffectOnce(() => {
        if (
            data?.is_reward_offer ||
            isPHStyleCallout ||
            isDealRush ||
            isGenericDelightPopup ||
            isTitleEmphasisDelightPopup ||
            isFreeCashOptIn
        ) {
            onImpressionDelightPopup(analyticsContextData);
        }
    });

    // manual closing
    const onClosePopup = useCallback(() => {
        onClickCloseDelightPopup(analyticsContextData);
        closeModal();
    }, [onClickCloseDelightPopup, closeModal, analyticsContextData]);

    const onCtaClick = useCallback(() => {
        if (onClickCtaDelightPopup) {
            onClickCtaDelightPopup(analyticsContextData);
        } else {
            onClickCloseDelightPopup(analyticsContextData);
        }
        closeModal();
    }, [onClickCtaDelightPopup, onClickCloseDelightPopup, closeModal, analyticsContextData]);

    return (
        <Container
            aria-modal="true"
            data-testid={DELIGHT_POPUP_TEST_IDS.POPUP}
            isDealRush={isDealRush}
            isToingCart={isToingCart}
            isBadgeOverhang={isRewardCashBurnPopup}
        >
            <ContentContainer
                as="div"
                isPHCallout={isPHStyleCallout}
                isDealRush={isDealRush}
                isGenericDelightPopup={isGenericDelightPopup}
                badgeOverhangHeight={
                    isRewardCashBurnPopup && hasBadge ? parseInt(String(height), 10) || undefined : undefined
                }
                isTitleEmphasisDelightPopup={isTitleEmphasisDelightPopup}
                isJioHotstarFlow={isJioHotstarFlow}
            >
                {!isPHStyleCallout && !isDealRush && !isGenericDelightPopup && !isTitleEmphasisDelightPopup && (
                    <>
                        {!isEmpty(data.logo_id) && (
                            <Image
                                cloudinaryId={data.logo_id}
                                lazyLoad={false}
                                width={isJioHotstarFlow ? "66px" : "90px"}
                            />
                        )}
                        <Title
                            variant="V2.body2.neutral.medium"
                            color="text_Med_Emphasis"
                            isJioHotstarFlow={isJioHotstarFlow}
                        >
                            Congratulations!
                        </Title>
                        <SavingsText
                            variant="V2.heading1.neutral.black"
                            color="text_Highest_Emphasis"
                            isJioHotstarFlow={isJioHotstarFlow}
                        >
                            {delightSavingsText}
                        </SavingsText>
                        <SubText
                            {...getSubTextVariantAndColor(isPHStyleCallout, isJioHotstarFlow)}
                            isPHCallout={isPHStyleCallout}
                        >
                            {data.subtitle}
                        </SubText>
                    </>
                )}
                {isPHStyleCallout && (
                    <>
                        {!isEmpty(data.logo_id) && <Image cloudinaryId={data.logo_id} lazyLoad={false} width="146px" />}
                        <SavingsText variant="V2.heading1.neutral.black" color="text_Highest_Emphasis">
                            {delightSavingsText}
                        </SavingsText>
                        <SubText
                            {...getSubTextVariantAndColor(isPHStyleCallout, isJioHotstarFlow)}
                            isPHCallout={isPHStyleCallout}
                        >
                            {data.subtitle}
                        </SubText>
                    </>
                )}
                {isTitleEmphasisDelightPopup && (
                    <>
                        {!isEmpty(data.logo_id) && !isEmpty(width) && !isEmpty(height) && (
                            <ImageContainer>
                                <Image cloudinaryId={cloudinaryId} width={width} height={height} />
                            </ImageContainer>
                        )}
                        {data.title && (
                            <Title variant="V2.heading1.neutral.black" color="text_Highest_Emphasis">
                                {data.title}
                            </Title>
                        )}
                        <SavingsText
                            variant="V2.body2.neutral.medium"
                            color="text_Low_Emphasis"
                            isTitleEmphasisDelightPopup={isTitleEmphasisDelightPopup}
                            dangerouslySetInnerHTML={{ __html: popupSubtitle }}
                        />
                    </>
                )}
                {isGenericDelightPopup && (
                    <>
                        {!isEmpty(data.logo_id) && !isEmpty(width) && !isEmpty(height) && (
                            <ImageContainer isBadgeOverhang={isRewardCashBurnPopup}>
                                <Image cloudinaryId={cloudinaryId} width={width} height={height} />
                            </ImageContainer>
                        )}
                        {data.title && (
                            <Title variant="V2.body2.neutral.medium" color="text_Med_Emphasis">
                                {data.title}
                            </Title>
                        )}
                        <SavingsText
                            variant="V2.heading1.neutral.black"
                            color="text_Highest_Emphasis"
                            isGenericDelightPopup={isGenericDelightPopup}
                            dangerouslySetInnerHTML={{ __html: popupSubtitle }}
                        />
                    </>
                )}
                {isDealRush && (
                    <>
                        {!isEmpty(data.logo_id) && <Image cloudinaryId={data.logo_id} lazyLoad={true} width="68px" />}
                        {data.title && (
                            <Title variant="V2.body2.neutral.medium" color="text_Med_Emphasis">
                                {data.title}
                            </Title>
                        )}
                        <SavingsText
                            variant="V2.heading1.neutral.bold"
                            color="text_Highest_Emphasis"
                            isDealRush={isDealRush}
                            dangerouslySetInnerHTML={{ __html: popupSubtitle }}
                        />
                    </>
                )}
                {underUtilisationText && !isDealRush && !isGenericDelightPopup && (
                    <UnderUtilisationCallout
                        variant="V2.body2.neutral.regular"
                        color="text_Med_Emphasis"
                        dangerouslySetInnerHTML={{ __html: underUtilisationText }}
                        isJioHotstarFlow={isJioHotstarFlow}
                    />
                )}
                <StyledGenericIcon Icon={ClearLightIcon} onClick={onClosePopup} />
            </ContentContainer>
            <CTAContainer isSmallMargin={usesTextButtonCta} isJioHotstarFlow={isJioHotstarFlow}>
                {usesTextButtonCta && data.cta?.text ? (
                    <TextButton
                        data-testid={DELIGHT_POPUP_TEST_IDS.CTA_BUTTON}
                        buttonSize="medium"
                        onClick={onCtaClick}
                        color={
                            popupCtaColor || (isGenericDelightPopup || isTitleEmphasisDelightPopup ? "primary" : "rain")
                        }
                    >
                        {data.cta.text}
                    </TextButton>
                ) : (
                    <SuperButton
                        data-testid={DELIGHT_POPUP_TEST_IDS.CTA_BUTTON}
                        variant="fullwidth"
                        buttonType="primary"
                        buttonSize={isJioHotstarFlow ? "medium" : "large"}
                        onClick={onCtaClick}
                        cornerRadius={isCartV3 ? "halfRounded" : undefined}
                    >
                        {TEXTS.COUPON_SUCCESS_CTA_TEXT}
                    </SuperButton>
                )}
            </CTAContainer>

            <DelightPopupTimer onAnimationEnd={closeModal} ctaColor={popupCtaColor} isClipped={isRewardCashBurnPopup} />
        </Container>
    );
};

export default DialogHOC(React.memo(DelightPopup));
