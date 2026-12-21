// deps
import React, { useCallback, useMemo, useRef } from "react";

// internal-deps
import { ElementObserver } from "@core-ui/components/ElementObserver";
import {
    ActionType,
    CouponCard as GenericCouponCardComponent,
} from "@swiggy-private/dls-web-recipe-common-web/dist/components/CouponCard";

import { Container } from "./styles";
import { COUPON_CARD_TESTS_IDS } from "@core-ui/constants/Coupon";
import {
    isGreatDealCouponGroup,
    isBestCouponGroup,
    isDoubleOfferCouponGroup,
    isPaymentOfferCouponGroup,
    getCouponType,
    getCouponListingType,
    isAppliedCouponGroup,
} from "@core-ui/helpers/Coupon";
import { isIPLSwiggySixesOfferCardWithAsset } from "@core-ui/helpers/Coupon";

//interfaces
import { COUPON_GROUP_TYPES, CouponInfo } from "@core-ui/interfaces/Common";
import { CouponCardImpressionPayload } from "@swiggy-private/core-types";

// helpers
import { useComputeTimerTag } from "./hooks/useComputeTimerTag";
import { isEmpty } from "@swiggy-private/js-utils";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types";

export interface CouponCardProps {
    type: COUPON_GROUP_TYPES;
    data: CouponInfo;
    onApplyCouponClick: (payload: CouponCardImpressionPayload) => void;
    clickMoreDetailsEvent?: (couponCode: string, couponType: string) => void;
    couponOffersImpressionEvent?: (payload: CouponCardImpressionPayload) => void;
    rewardOfferImpressionEvent?: (payload: CouponCardImpressionPayload) => void;
    isCouponSuggestionFlow?: boolean;
    isPaymentListingCouponCard?: boolean;
    showTncCouponHalfcard?: (coupon: CouponInfo) => void;
    isLastCouponInGroup?: boolean;
    isGiftingCouponListing?: boolean;
    actionType?: ActionType;
    isApplied?: boolean;
    onCheckboxClick?: (couponId: string) => void;
    isCartV3?: boolean;
    /** 1-based place in the visible listing, e.g. "1/32". */
    listingPosition?: string;
}

const LEXUS_RIBBON_BACKGROUND_COLOR = "linear-gradient(90deg, #FF5200 0%, #EF4D86 100%)";

const joinCouponAnalyticsList = (values?: string[]): string | undefined =>
    values && values.length > 0 ? values.join(",") : undefined;

const CouponCard: React.FC<CouponCardProps> = ({
    type,
    data,
    onApplyCouponClick,
    clickMoreDetailsEvent,
    isCouponSuggestionFlow,
    couponOffersImpressionEvent,
    rewardOfferImpressionEvent,
    isPaymentListingCouponCard = false,
    showTncCouponHalfcard,
    isLastCouponInGroup = false,
    isGiftingCouponListing,
    actionType,
    isApplied,
    onCheckboxClick,
    isCartV3 = false,
    listingPosition,
}: CouponCardProps) => {
    const {
        id,
        title = "",
        applicable = false,
        subtitle,
        description,
        logo,
        ribbonText,
        tnc,
        ctaText,
        emphasisedSubtitle,
        validityText,
        benefitsInfo,
        offerTag,
        couponType,
        ribbonUiMeta,
        tagIdentifiers,
        isSelected,
        businessLine,
    } = data;

    /** Last rank sent for this card. A slicer change produces a new index/total and is sent again. */
    const firedListingPositionRef = useRef<string | null>(null);
    const rewardImpressionFiredRef = useRef(false);
    const isIPLSwiggySixCouponCard = isIPLSwiggySixesOfferCardWithAsset(tagIdentifiers, ribbonUiMeta);
    const { titleTimerTag, timerAnalyticsPayload } = useComputeTimerTag({ data });

    const applyCouponHandler = useCallback(() => {
        applicable &&
            !isEmpty(title) &&
            onApplyCouponClick({
                offerId: id || "",
                isApplicable: applicable,
                couponCode: title,
                couponType: getCouponType(isPaymentListingCouponCard),
                timerPayload: timerAnalyticsPayload,
                type,
            });
    }, [applicable, title, onApplyCouponClick, id, isPaymentListingCouponCard, timerAnalyticsPayload, type]);

    // Tells if the coupon card is in the payment listing page or restaurant listing page
    const couponCardType = getCouponListingType(isPaymentListingCouponCard);

    // Tells if the coupon card is a payment offer coupon card i.e a couponless offer (Can be present on both restaurant and payment coupon listing page)
    const isPaymentOfferCoupon = isPaymentOfferCouponGroup(type);

    const isBestCoupon = isBestCouponGroup(type) && !isIPLSwiggySixCouponCard;
    const isGreatDealCoupon = isGreatDealCouponGroup(type);
    const isDoubleOffer = isDoubleOfferCouponGroup(couponType);
    const isAppliedCoupon = isAppliedCouponGroup(type);

    const showRibbon = !isPaymentOfferCoupon && ribbonText;

    const onCheckboxClickHandler = useCallback(() => {
        onCheckboxClick?.(id || "");
    }, [onCheckboxClick, id]);

    const onViewEnter = useCallback(() => {
        if (isPaymentOfferCoupon) {
            if (rewardImpressionFiredRef.current) {
                return;
            }
            rewardOfferImpressionEvent?.({
                offerId: id || "",
                isApplicable: applicable,
                couponName: title,
                couponType: getCouponType(isPaymentListingCouponCard),
            });
            rewardImpressionFiredRef.current = true;
            return;
        }
        const rank = listingPosition ?? "";
        if (firedListingPositionRef.current === rank) {
            return;
        }
        couponOffersImpressionEvent?.({
            offerId: id || "",
            isApplicable: applicable,
            couponCode: title,
            couponType: getCouponType(isPaymentListingCouponCard),
            section: type,
            timerPayload: timerAnalyticsPayload,
            description: description,
            isSelected: isSelected,
            isApplied: isApplied,
            applicabletype: businessLine,
            position: listingPosition,
            paymentMethodList: joinCouponAnalyticsList(data.paymentMethodList ?? data.linkingInfo?.paymentMethodList),
            paymentIdentifier: joinCouponAnalyticsList(data.paymentIdentifier ?? data.linkingInfo?.paymentIdentifier),
        });
        // ElementObserver runs on every intersecting render, including timer ticks. Send again only when the rank changes.
        firedListingPositionRef.current = rank;
    }, [
        applicable,
        couponOffersImpressionEvent,
        data,
        description,
        id,
        isPaymentListingCouponCard,
        isPaymentOfferCoupon,
        isApplied,
        isSelected,
        businessLine,
        listingPosition,
        rewardOfferImpressionEvent,
        timerAnalyticsPayload,
        title,
        type,
    ]);

    const enableTnC = useCallback(() => {
        title && clickMoreDetailsEvent?.(title, type);
        if (isPaymentListingCouponCard) {
            // show tnc for payment listing coupon
            const newData = {
                ...data,
                isCouponLessCard: isPaymentOfferCoupon,
            };
            showTncCouponHalfcard?.(newData);
        }
    }, [
        title,
        type,
        clickMoreDetailsEvent,
        isPaymentListingCouponCard,
        showTncCouponHalfcard,
        data,
        isPaymentOfferCoupon,
    ]);

    const ribbonUiMetaData = useMemo(() => {
        if (isCartV3) {
            return {
                ...ribbonUiMeta,
                backgroundColor: LEXUS_RIBBON_BACKGROUND_COLOR,
                textColor: "text_Button_Primary" as keyof IColors,
            };
        }

        return ribbonUiMeta;
    }, [isCartV3, ribbonUiMeta]);

    const savingsTitleColor: keyof IColors = useMemo(() => {
        if (applicable || isGreatDealCoupon) {
            return "positive";
        }
        if (isGiftingCouponListing) {
            return "negative";
        }
        return "text_Med_Emphasis";
    }, [applicable, isGreatDealCoupon, isGiftingCouponListing]);

    return (
        <ElementObserver onViewEnter={onViewEnter} data-testid={COUPON_CARD_TESTS_IDS.CONTAINER}>
            <Container isLastCouponInGroup={isLastCouponInGroup} isCartV3={isCartV3}>
                <GenericCouponCardComponent
                    timerTag={titleTimerTag}
                    couponName={title}
                    applicable={applicable}
                    savingsTitle={subtitle}
                    savingsTitleColor={savingsTitleColor}
                    savingsSubtitle={emphasisedSubtitle}
                    description={description}
                    logoImageId={logo}
                    ribbonText={ribbonText}
                    ribbonUiMetaData={ribbonUiMetaData}
                    showSlantedRects={isBestCoupon}
                    showStarIcon={isDoubleOffer}
                    showApplyCta={!isPaymentOfferCoupon}
                    showRibbon={!!showRibbon}
                    validityText={validityText}
                    offerTag={offerTag}
                    tncData={tnc}
                    benefitsData={benefitsInfo}
                    applyCtaText={ctaText}
                    onApplyCouponClick={applyCouponHandler}
                    moreCtaOnClick={enableTnC}
                    isCouponSuggestionFlow={isCouponSuggestionFlow}
                    couponCardType={couponCardType}
                    isCouponLessCard={isPaymentListingCouponCard && isPaymentOfferCoupon}
                    isV2={isGiftingCouponListing}
                    actionType={actionType}
                    applied={isGiftingCouponListing ? isApplied : isAppliedCoupon}
                    onCheckboxClick={onCheckboxClickHandler}
                />
            </Container>
        </ElementObserver>
    );
};

export default CouponCard;
