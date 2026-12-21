// deps
import React, { ReactElement, memo, useCallback } from "react";

// internal-deps
import { ElementObserver, ErrorBoundary, LottieAnimation } from "@swiggy-private/core-ui";
import { format, getNRErrorInfo, isEmpty } from "@swiggy-private/js-utils";
import { CART_PMM_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { RenderingDetails } from "@swiggy-private/cart-types";
import { NEWRELIC_TABLES, recordNREvent } from "@swiggy-private/checkout-core";

// hooks
import { useCartPMMWidget } from "@cart-client/hooks/useCartPMMWidget";

// styles
import { CartPMMBanner, CartPMMContainer, CartPMMImage, CartPMMLottie } from "./styles";

// constants
import { MRO_PMM_BANNER_LOOP_COUNTER } from "@cart-client/constants/MROConstants";

export interface CartPMMWidgetProps {
    widgetData: RenderingDetails;
}

function CartPMMWidgetContent({ widgetData }: CartPMMWidgetProps): ReactElement | null {
    const { shouldRender, aspectRatio, isLottie, imageUrl, lottieData, onImpression, onClick, isWithinFrequencyCap } =
        useCartPMMWidget(widgetData);

    // No aspect ratio OR cap exceeded — render nothing
    if (!aspectRatio || !isWithinFrequencyCap) {
        return null;
    }

    const isLoading = !shouldRender;

    const renderAsset = (): ReactElement | null => {
        if (isLottie && !isEmpty(lottieData)) {
            return (
                <CartPMMLottie data-testid={CART_PMM_TEST_IDS.LOTTIE}>
                    <LottieAnimation
                        animationData={lottieData}
                        visible={true}
                        playLottie={true}
                        autoplay={true}
                        loop={MRO_PMM_BANNER_LOOP_COUNTER}
                        backwardSpeed={1}
                        forwardSpeed={1}
                        playIfVisible={false}
                        preserveAspect="xMidYMid slice"
                    />
                </CartPMMLottie>
            );
        }
        if (!isEmpty(imageUrl)) {
            return (
                <CartPMMImage
                    src={imageUrl}
                    fit="contain"
                    alt=""
                    data-testid={CART_PMM_TEST_IDS.IMAGE}
                    cloudinaryWidth={700}
                />
            );
        }
        return null;
    };

    return (
        <CartPMMContainer data-testid={format(CART_PMM_TEST_IDS.CONTAINER, widgetData.key)}>
            <ElementObserver onViewEnter={onImpression}>
                <CartPMMBanner
                    aspectRatio={aspectRatio}
                    isLoading={isLoading}
                    onClick={isLoading ? undefined : onClick}
                    role="button"
                    data-testid={CART_PMM_TEST_IDS.BANNER}
                >
                    {!isLoading && renderAsset()}
                </CartPMMBanner>
            </ElementObserver>
        </CartPMMContainer>
    );
}

function CartPMMWidget({ widgetData }: CartPMMWidgetProps): ReactElement | null {
    const onError = useCallback(
        (error?: Error, errorInfo?: React.ErrorInfo) => {
            const errorEvents = getNRErrorInfo(error, errorInfo);

            recordNREvent({
                eventType: NEWRELIC_TABLES.CHECKOUT_WEB_ERROR_BOUNDARY,
                widgetType: "CART_PMM_WIDGET",
                widgetKey: widgetData?.key,
                ...errorEvents,
            });
        },
        [widgetData?.key],
    );

    return (
        <ErrorBoundary errorContent={null} errorFallback={onError}>
            <CartPMMWidgetContent widgetData={widgetData} />
        </ErrorBoundary>
    );
}

export default memo(CartPMMWidget);
