// deps
import React, { ReactElement, useCallback, useEffect, useMemo, useRef, useState } from "react";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";
import { useIsomorphicLayoutEffect } from "@core-ui/hooks/useIsomorphicLayoutEffect";

// interface
import {
    TurboStripCalloutAnalytics,
    TurboStripData,
    TurboStripEventAction,
    TurboStripType,
} from "@core-ui/interfaces/Turbo";
import { ACCESSIBILITY_ROLES } from "@swiggy-private/core-types";

// dls
import { default as Svg12 } from "@swiggy-private/dls-web-icons/dist/web/generic/chevronRight/12";
import { default as InfoIcon } from "@swiggy-private/dls-web-icons/dist/web/generic/info/12";
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// constants
import {
    STAR_ICON,
    STRIP_DIMENSIONS,
    SPLIT_PAY_ICON_DIMENSIONS,
    DEFAULT_STRIP_A11Y_ACTION,
    CALLOUT_INFO_A11Y_LABEL,
} from "./constants";

// styles
import {
    Chevron,
    CtaTextWrapper,
    InfoWrapper,
    RightContent,
    Strip,
    StripContent,
    StripWrapper,
    StripWrapperParent,
    CalloutInfoButton,
    CalloutTooltipAnchor,
    CalloutTooltipPosition,
    CalloutPointer,
} from "./styles";

// component
import TurboStripContent from "./components/TurboStripContent";
import { NewTag } from "@core-ui/widgets/new-tag";
import AriaHidden from "@core-ui/components/accessibility/aria-hidden/AriaHidden";
import Tooltip from "@core-ui/components/tooltip/Tooltip";

// helpers
import { handleKeyboardActivation } from "@core-ui/helpers/Dom";
import { getTurboStripCalloutText, isCODFeatureStrip } from "./utils";
import { getCalloutTooltipLayout, CalloutTooltipLayout } from "./getCalloutTooltipLayout";
import { TURBO_STRIP_TEST_IDS } from "@swiggy-private/payment-test-ids";

export interface TurboStripProps {
    data: TurboStripData;
    onClickTurboStrip?: TurboStripEventAction;
    onImpressionTurboStrip?: TurboStripEventAction;
    calloutAnalytics?: TurboStripCalloutAnalytics;
    isTurboV2?: boolean;
    isTurbo?: boolean;
    isCartV3?: boolean;
}

function TurboStrip(props: TurboStripProps): ReactElement | null {
    const {
        onClickTurboStrip,
        onImpressionTurboStrip,
        calloutAnalytics,
        isTurboV2,
        data,
        isTurbo = true,
        isCartV3 = false,
    } = props;

    const {
        stripMsg = "",
        isNewBanner = true,
        bannerId = "",
        iconUrl = "",
        type = TurboStripType.STATIC,
        cta,
        codPslaTurboNotVisibleReason,
    } = data;
    const isCODStripFeature = isCODFeatureStrip(type);
    const calloutText = getTurboStripCalloutText(data);
    const hasCallout = !isEmpty(calloutText);
    const iconUrlCloudId = isEmpty(iconUrl) ? STAR_ICON : iconUrl;
    const [showCalloutTooltip, setShowCalloutTooltip] = useState(false);
    const [calloutTooltipLayout, setCalloutTooltipLayout] = useState<CalloutTooltipLayout | null>(null);
    const calloutInfoRef = useRef<HTMLDivElement>(null);
    const stripParentRef = useRef<HTMLDivElement>(null);

    const isStaticInverse = type === TurboStripType.STATIC_INVERSE;

    const handleOnClick = useCallback(() => {
        !isEmpty(onClickTurboStrip) && onClickTurboStrip(isNewBanner, bannerId, stripMsg);
    }, [isNewBanner, bannerId, stripMsg, onClickTurboStrip]);

    // The visible strip text is aria-hidden (to avoid reading partial animations), so the
    // focusable strip needs its own accessible name describing the message and the tap action.
    const stripAccessibilityLabel = useMemo(() => {
        const cleanedMsg = stripMsg.replace(/\[\[|\]\]/g, "").trim();
        const action = cta?.text || DEFAULT_STRIP_A11Y_ACTION;
        return isEmpty(cleanedMsg) ? action : `${cleanedMsg}, ${action}`;
    }, [stripMsg, cta]);

    const splitPayIconDimensions = useMemo(() => {
        if (type === TurboStripType.DYNAMIC_SPLIT_PAY_INFO) {
            return SPLIT_PAY_ICON_DIMENSIONS;
        }
        return STRIP_DIMENSIONS;
    }, [type]);

    const iconComp = useCallback(() => {
        if (isCODStripFeature || [TurboStripType.STATIC_INVERSE].includes(type)) {
            return null;
        }

        if (isNewBanner) {
            return <NewTag skipShimmer />;
        }
        return <Image {...splitPayIconDimensions} cloudinaryId={iconUrlCloudId} alt="Turbo Strip Icon" />;
    }, [isCODStripFeature, type, isNewBanner, splitPayIconDimensions, iconUrlCloudId]);

    const chevronColor = useMemo(() => {
        if (isCODStripFeature) {
            return "special_primary";
        }
        if (isCartV3) {
            return "text_Med_Emphasis";
        }
        return "text_High_Emphasis";
    }, [isCODStripFeature, isCartV3]);

    const handleCalloutInfoClick = useCallback(
        (event: React.SyntheticEvent) => {
            event.stopPropagation();
            calloutAnalytics?.onInfoClick?.(bannerId, calloutText);
            setShowCalloutTooltip((previous) => !previous);
        },
        [bannerId, calloutAnalytics, calloutText],
    );

    const handleCalloutTooltipImpression = useCallback(() => {
        calloutAnalytics?.onTooltipImpression?.(bannerId, calloutText);
    }, [bannerId, calloutAnalytics, calloutText]);

    const handleCalloutTooltipClose = useCallback(() => {
        calloutAnalytics?.onTooltipDismiss?.(bannerId, calloutText);
        setShowCalloutTooltip(false);
    }, [bannerId, calloutAnalytics, calloutText]);

    useIsomorphicLayoutEffect(() => {
        if (!showCalloutTooltip || !calloutInfoRef.current || !stripParentRef.current) {
            setCalloutTooltipLayout(null);
            return;
        }

        setCalloutTooltipLayout(getCalloutTooltipLayout(calloutInfoRef.current, stripParentRef.current));
    }, [showCalloutTooltip]);

    useEffect(() => {
        if (isEmpty(onImpressionTurboStrip) || isEmpty(stripMsg)) {
            return;
        }

        const notVisibleReason = codPslaTurboNotVisibleReason?.trim();
        if (notVisibleReason) {
            onImpressionTurboStrip(isNewBanner, bannerId, stripMsg, notVisibleReason);
            return;
        }

        onImpressionTurboStrip(isNewBanner, bannerId, stripMsg);
    }, [onImpressionTurboStrip, isNewBanner, bannerId, stripMsg, codPslaTurboNotVisibleReason]);

    useEffect(() => {
        // COD strip nudge is tied to banner id chrome, independent of callout tooltip copy.
        if (isCODStripFeature) {
            calloutAnalytics?.onNudgeImpression?.(bannerId, calloutText);
        }
    }, [bannerId, calloutAnalytics, calloutText, isCODStripFeature]);

    if (isEmpty(stripMsg)) return null;

    return (
        <StripWrapperParent
            ref={stripParentRef}
            type={type}
            $isCODStripFeature={isCODStripFeature}
            onClick={handleOnClick}
            role={ACCESSIBILITY_ROLES.BUTTON}
            tabIndex={0}
            aria-label={stripAccessibilityLabel}
            onKeyDown={handleKeyboardActivation(handleOnClick)}
        >
            <StripWrapper isTurboV2={isTurboV2} isTurbo={isTurbo} $isCODStripFeature={isCODStripFeature} type={type}>
                <StripContent>
                    <InfoWrapper>
                        <AriaHidden as="div">{iconComp()}</AriaHidden>
                        <TurboStripContent data={data} isCartV3={isCartV3} />
                        {hasCallout && (
                            <CalloutTooltipAnchor>
                                <CalloutInfoButton
                                    ref={calloutInfoRef}
                                    role={ACCESSIBILITY_ROLES.BUTTON}
                                    tabIndex={0}
                                    aria-label={CALLOUT_INFO_A11Y_LABEL}
                                    aria-expanded={showCalloutTooltip}
                                    onClick={handleCalloutInfoClick}
                                    onKeyDown={handleKeyboardActivation(handleCalloutInfoClick)}
                                >
                                    <GenericIcon
                                        Icon={InfoIcon}
                                        strokeColor="special_primary"
                                        fillColor="special_primary"
                                    />
                                </CalloutInfoButton>
                            </CalloutTooltipAnchor>
                        )}
                    </InfoWrapper>
                    {!isEmpty(cta?.text) ? (
                        <CtaTextWrapper
                            variant="V2.overline.neutral.bold"
                            color="text_inverse_Highest_Emphasis"
                            maxLines={1}
                            aria-hidden="true"
                        >
                            {cta?.text}
                        </CtaTextWrapper>
                    ) : (
                        <RightContent aria-hidden="true">
                            <Chevron $isCODStripFeature={isCODStripFeature} type={type} />
                            <GenericIcon Icon={Svg12} fillColor={chevronColor} />
                        </RightContent>
                    )}
                </StripContent>
                {!isStaticInverse && <Strip />}
            </StripWrapper>
            {hasCallout && showCalloutTooltip && !isEmpty(calloutTooltipLayout) && (
                <CalloutTooltipPosition
                    $top={calloutTooltipLayout.top}
                    $left={calloutTooltipLayout.left}
                    $width={calloutTooltipLayout.width}
                    $transform={calloutTooltipLayout.transform}
                >
                    <Tooltip
                        onClickClose={handleCalloutTooltipClose}
                        onImpression={handleCalloutTooltipImpression}
                        dataTestId={TURBO_STRIP_TEST_IDS.CALLOUT_TOOLTIP}
                        closeIconDataTestId={TURBO_STRIP_TEST_IDS.CALLOUT_TOOLTIP_CLOSE}
                        bottomArrowPosition="right"
                        bottomArrowOffsetLeft={calloutTooltipLayout.bottomArrowOffsetLeft}
                        widthPx={calloutTooltipLayout.widthPx}
                        animateIn
                    >
                        <Text variant="V2.body3.neutral.regular" color="text_inverse_Highest_Emphasis">
                            {calloutText}
                        </Text>
                    </Tooltip>
                </CalloutTooltipPosition>
            )}
            {type === TurboStripType.COD_TRUE_PSLA && <CalloutPointer />}
        </StripWrapperParent>
    );
}

export default React.memo(TurboStrip);
