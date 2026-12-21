import React, { memo, ReactNode, useMemo } from "react";
import { default as ArrowBack } from "@swiggy-private/dls-web-icons/dist/web/generic/arrowBack/20";

// dls
import { GenericIcon } from "@swiggy-private/dls-web-icons/dist/GenericIconWeb";

// style
import { HeaderContentWrapper, IconContainer } from "../Header.style";
import { isEmpty } from "@swiggy-private/js-utils";
import { IPreOrderData } from "@swiggy-private/cart-types";

const HeaderContent = ({
    onBackButtonClick,
    children,
    restaurantName,
    isCartError,
    isEmptyCart,
    isRtbXpEnabled,
    isAnimationInProgress,
    preOrderData,
}: {
    onBackButtonClick: VoidFunction;
    children: ReactNode;
    restaurantName?: string;
    isCartError?: boolean;
    isEmptyCart?: boolean;
    isRtbXpEnabled?: boolean;
    isAnimationInProgress?: boolean;
    preOrderData?: IPreOrderData;
}) => {
    // Determine the stroke and fill color based on the theme and environment
    const isStaging = typeof window !== "undefined" && window.__ENVIRONMENT__ === "staging";
    const isStaging2 = typeof window !== "undefined" && window.__ENVIRONMENT__ === "staging-2";
    const iconColor = useMemo(() => {
        if (isStaging) {
            return "rain";
        } else if (isStaging2) {
            return "warning";
        }

        if (isRtbXpEnabled && isEmpty(preOrderData)) {
            return "text_Highest_Emphasis";
        }
        if (isEmpty(restaurantName)) {
            return "text_Med_Emphasis";
        }

        return "background_Primary";
    }, [isStaging, isStaging2, isRtbXpEnabled, restaurantName, preOrderData]);

    return (
        <HeaderContentWrapper
            $isRtbXpEnabled={isRtbXpEnabled}
            restaurantName={restaurantName}
            isCartError={isCartError}
            isEmptyCart={isEmptyCart}
            $isAnimationInProgress={isAnimationInProgress}
        >
            <IconContainer $isAnimationInProgress={isAnimationInProgress} $isPreOrderEnabled={!isEmpty(preOrderData)}>
                <GenericIcon
                    Icon={ArrowBack}
                    onClick={onBackButtonClick}
                    strokeColor={iconColor}
                    fillColor={iconColor}
                />
            </IconContainer>
            <div>{children}</div>
        </HeaderContentWrapper>
    );
};

export default memo(HeaderContent);
