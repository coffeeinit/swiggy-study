// deps
import React, { memo, ReactNode, ReactElement, useCallback, useRef, useContext, useMemo } from "react";
import classNames from "classnames";

// internal-deps
import { format } from "@swiggy-private/core-ui";
import {
    CheckoutContext,
    CheckoutActionTypes,
    useCustomHardwareBack,
    CheckoutRoute,
    CouponListingActionPayload,
    isJioHotstarFlow,
} from "@swiggy-private/checkout-core";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// context
import { CartFlowContext } from "@cart-client/contexts/CartFlowContext";
// components
import CommonUIWrapper from "@cart-client/components/common-ui-wrapper/CommonUIWrapper";

// styles
import styles from "./CouponUIWrapper.scss";

// utils
import { isEmpty } from "@cart-client/utils/Core";
import { shouldSkipCartReloadOnRedirection } from "@cart-client/helpers/CouponListing";
import { isGiftingCartSource } from "@cart-client/helpers/GiftingCart";

// constants
import { APPLY_COUPON_TEXTS, COUPON_LISTING_TAB_TEXTS } from "@cart-client/constants/Coupon";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";

interface CouponUIWrapperProps {
    children: ReactNode;
    containerId?: string;
    cartTotal?: string;
    isLoading: boolean;
    isPaymentCouponListingPage?: boolean;
    isGiftingCartEmpty?: boolean;
    isCartV3?: boolean;
    /** POR v2 listing: fixed "Apply Coupons" title, no cart total subtitle, tabbed container styles. */
    isTabbedCouponListing?: boolean;
    /** Optional control shown at the right of the page title, e.g. the "+ Enter code" button. Omitted for BAU. */
    headerAction?: ReactElement | null;
}

export interface ScrollableDivElement extends HTMLDivElement {
    getScrollPosition: () => number;
}

const CouponHeaderContent = (props: {
    subTitle?: string;
    title: string;
    isGiftingCouponListing?: boolean;
    isGiftingCartEmpty?: boolean;
    isCartV3?: boolean;
    headerAction?: ReactElement | null;
}): ReactElement | null => {
    const {
        title,
        subTitle,
        isGiftingCouponListing,
        isGiftingCartEmpty = false,
        isCartV3 = false,
        headerAction = null,
    } = props;

    if (isGiftingCouponListing && isGiftingCartEmpty) {
        return null;
    }

    const titleContent = (
        <div className={styles.containerHeaderWrapper} tabIndex={-1}>
            <Text
                color={isCartV3 ? "text_High_Emphasis" : "text_Highest_Emphasis"}
                variant={isCartV3 ? "V2.body2.neutral.medium" : "V2.body1.neutral.bold"}
                asElement="h1"
            >
                {title}
            </Text>
            {subTitle && (
                <Text
                    className={styles.containerHeaderSubtitle}
                    asElement="h2"
                    color={isCartV3 ? "text_Low_Emphasis" : "text_Med_Emphasis"}
                    variant="V2.body3.neutral.regular"
                >
                    {subTitle}
                </Text>
            )}
        </div>
    );

    if (!headerAction) {
        return titleContent;
    }

    return (
        <div className={styles.containerHeaderRow}>
            {titleContent}
            {headerAction}
        </div>
    );
};

/**
 * Page shell for every coupon listing screen (BAU, MRO, gifting and the tabbed POR v2 listing): back handling,
 * header with title/subtitle, and the scroll container around the listing content passed as `children`.
 */
const CouponUIWrapper = ({
    children,
    cartTotal,
    isLoading,
    isPaymentCouponListingPage,
    isTabbedCouponListing = false,
    headerAction = null,
    ...props
}: CouponUIWrapperProps): React.ReactElement => {
    const { containerId, isCartV3 = false } = props;
    const { checkoutState, setCheckoutState } = useContext(CheckoutContext);
    const { data } = useContext(CartFlowContext);
    const isGiftingCouponListing = isGiftingCartSource(data?.cartSource);

    const _onBack = useCallback(() => {
        // Skip reloading cart if the user is clicking on back within n seconds of coming to couponlisting
        const skipCartReload = shouldSkipCartReloadOnRedirection(
            (checkoutState?.payload as CouponListingActionPayload)?.couponListingLaunchTimestamp,
        );

        if (isGiftingCouponListing) {
            setCheckoutState({
                type: CheckoutActionTypes.SHOW_GIFTING_CART,
                payload: {
                    skipCartReload,
                },
            });
        } else if (isMROFlow()) {
            setCheckoutState({
                type: CheckoutActionTypes.SHOW_MRO_FOOD_CART,
                payload: {
                    skipCartReload,
                },
            });
        } else {
            setCheckoutState({
                type: CheckoutActionTypes.SHOW_CART,
                payload: {
                    skipCartReload,
                },
            });
        }
    }, [checkoutState?.payload, isGiftingCouponListing, setCheckoutState]);

    useCustomHardwareBack(
        [CheckoutRoute.COUPON_LISTING, CheckoutRoute.GIFTING_COUPON_LISTING, CheckoutRoute.MRO_FOOD_COUPON_LISTING],
        _onBack,
    );

    const containerRef = useRef<ScrollableDivElement>(null);

    const containerClass = classNames(styles.container, {
        [styles.containerLockScroll]: isLoading,
        [styles.containerTabbed]: isTabbedCouponListing,
        [styles.containerGiftingCart]: isGiftingCouponListing && !props.isGiftingCartEmpty,
    });

    let pageTitle = APPLY_COUPON_TEXTS.TITLE;
    if (isPaymentCouponListingPage) {
        pageTitle = APPLY_COUPON_TEXTS.PAYMENT_COUPONS_PAGE_TITLE;
    } else if (isCartV3) {
        pageTitle = APPLY_COUPON_TEXTS.TITLE_V3;
    }

    const { title, subTitle } = useMemo(() => {
        // the tabbed listing has one fixed title and no cart total subtitle
        if (isTabbedCouponListing) {
            return { title: COUPON_LISTING_TAB_TEXTS.PAGE_TITLE, subTitle: "" };
        }
        const subtitleText = isPaymentCouponListingPage
            ? APPLY_COUPON_TEXTS.TOTAL_PAYABLE_SUB_TITLE
            : APPLY_COUPON_TEXTS.SUB_TITLE;
        return {
            title: pageTitle,
            subTitle: isEmpty(Number(cartTotal)) ? "" : format(subtitleText, cartTotal || ""),
        };
    }, [cartTotal, isPaymentCouponListingPage, isTabbedCouponListing, pageTitle]);

    return (
        <CommonUIWrapper
            onBack={_onBack}
            header={
                <CouponHeaderContent
                    title={title}
                    subTitle={subTitle}
                    isGiftingCouponListing={isGiftingCouponListing}
                    isGiftingCartEmpty={props.isGiftingCartEmpty}
                    isCartV3={isCartV3}
                    headerAction={headerAction}
                />
            }
            content={children}
            key={0}
            ref={containerRef}
            containerId={containerId}
            containerCSSClass={containerClass}
            headerCSSClass={styles.containerHeader}
            isPageScrolled={true}
            isJioHotstarFlow={isJioHotstarFlow()}
            isCartV3={isCartV3}
        />
    );
};

export default memo(CouponUIWrapper);
