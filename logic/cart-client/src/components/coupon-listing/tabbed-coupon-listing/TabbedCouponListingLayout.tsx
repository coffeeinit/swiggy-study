import React, { memo, ReactElement, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import {
    AsyncComponent,
    CouponListingShimmer,
    ElementObserver,
    GenericError,
    IMAGE_ASSETS,
} from "@swiggy-private/core-ui";
import {
    CouponListingBody,
    EnterCouponCodeButton,
    EnterCouponCodeHalfCard,
    ListingHeadersTabs,
} from "@swiggy-private/cart-ui";
import { AnalyticsContext, CouponPageType } from "@swiggy-private/checkout-core";
import { ICouponPaymentMethodTab } from "@swiggy-private/cart-types";
import {
    impressionCouponSubTabEvent,
    impressionCouponTabEvent,
} from "@cart-client/analytics/events/CouponListing";
import { couponTabName } from "../hooks/useCouponListingTabAnalytics";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import type { IPLWidgetControllerCards } from "@swiggy-private/dls-react-mxn/dist/WidgetController/PLWidgetController/type";

import {
    COUPON_LINKING_CONTAINER_ROOT_ID,
    COUPON_LISTING_TABS,
    COUPON_LISTING_TAB_TEXTS,
    ENTER_COUPON_CODE_HALF_CARD_TEXTS,
    ENTER_COUPON_CODE_TEXTS,
} from "@cart-client/constants/Coupon";
import { CouponRendererContext } from "@cart-client/contexts/CouponRendererContext";
import { CouponUIWrapper } from "../coupon-ui-wrapper";
import { MxNRenderer } from "../MxNRenderer";
import { PaymentOffersInstrumentLinkingLazy } from "../PaymentOffersInstrumentLinkingLazy";
import type { useEnterCouponCode } from "../enter-coupon-code";
import couponUIStyles from "../coupon-ui-wrapper/CouponUIWrapper.scss";
import { ObserverNoWidthStyles, TabbedListingLayout, TabbedListingScroll, TabbedListingTabs } from "./styles";

interface TabbedCouponListingLayoutProps {
    activeCouponTab: CouponPageType;
    onCouponTabChange: (tab: CouponPageType) => void;
    isFetching: boolean;
    isCouponListingEmpty: boolean;
    visibleCards: IPLWidgetControllerCards[];
    paymentMethodTabs: ICouponPaymentMethodTab[];
    selectedPaymentMethodTabIds: string[];
    onPaymentMethodTabClick: (tabId: string) => void;
    onImpressionErrorPage: () => void;
    couponRendererContextValue: React.ContextType<typeof CouponRendererContext>;
    cartTotal: number;
    isPaymentCouponListingPage: boolean;
    isCartV3: boolean;
    enterCouponCode: ReturnType<typeof useEnterCouponCode>;
    isLinkingUiMounted: boolean;
    linkingProps: Pick<
        React.ComponentProps<typeof PaymentOffersInstrumentLinkingLazy>,
        "request" | "onLinkingComplete"
    >;
    /** Overlays (bottom sheet, popups, T&C half card) shared with the single listing. */
    children?: ReactNode;
    onOffersListingImpression?: () => void;
}

/** Presentation of the tabbed listing (page shell, tabs, slicers, cards). All state and handlers come from `CouponListing`. */
export const TabbedCouponListingLayout = memo(function TabbedCouponListingLayout({
    activeCouponTab,
    onCouponTabChange,
    isFetching,
    isCouponListingEmpty,
    visibleCards,
    paymentMethodTabs,
    selectedPaymentMethodTabIds,
    onPaymentMethodTabClick,
    onImpressionErrorPage,
    couponRendererContextValue,
    cartTotal,
    isPaymentCouponListingPage,
    isCartV3,
    enterCouponCode,
    isLinkingUiMounted,
    linkingProps,
    children,
    onOffersListingImpression,
}: TabbedCouponListingLayoutProps): ReactElement {
    const theme = useTheme();
    const { impressionEvent } = useContext(AnalyticsContext);

    const onTabsImpression = useCallback(
        (entries: { tabId: CouponPageType; selected: boolean }[]) => {
            entries.forEach(({ tabId, selected }) => {
                impressionCouponTabEvent(impressionEvent, couponTabName(tabId), selected);
            });
        },
        [impressionEvent],
    );

    const onPaymentMethodSlicersImpression = useCallback(
        (entries: { slicerId: string; selected: boolean }[]) => {
            const couponTab = couponTabName(activeCouponTab);
            entries.forEach(({ slicerId, selected }) => {
                impressionCouponSubTabEvent(impressionEvent, couponTab, slicerId, selected);
            });
        },
        [activeCouponTab, impressionEvent],
    );

    const [isListingScrolled, setIsListingScrolled] = useState(false);
    const setListingScrolled = useCallback(() => setIsListingScrolled(true), []);
    const unsetListingScrolled = useCallback(() => setIsListingScrolled(false), []);

    const emptyState = useMemo(
        () => (
            <GenericError
                pageImpressionEvent={onImpressionErrorPage}
                primaryAction={null}
                action={null}
                title={COUPON_LISTING_TAB_TEXTS.EMPTY_TITLE}
                message={COUPON_LISTING_TAB_TEXTS.EMPTY_SUBTITLE}
                imageId={IMAGE_ASSETS.ERROR_IMAGE_ID_UX4}
                className={couponUIStyles.couponPageTabbedError}
                imageClassName={couponUIStyles.couponPageTabbedErrorImage}
            />
        ),
        [onImpressionErrorPage],
    );

    const cardList = useMemo(
        () => (
            <AsyncComponent
                placeholder={CouponListingShimmer}
                resolve={MxNRenderer}
                cards={visibleCards}
                theme={theme}
            />
        ),
        [visibleCards, theme],
    );

    return (
        <CouponUIWrapper
            cartTotal={cartTotal.toString()}
            isLoading={isFetching}
            isPaymentCouponListingPage={isPaymentCouponListingPage}
            isTabbedCouponListing
            isCartV3={isCartV3}
            headerAction={<EnterCouponCodeButton label={ENTER_COUPON_CODE_TEXTS.CTA} onClick={enterCouponCode.open} />}
        >
            <TabbedListingLayout>
                <TabbedListingTabs $isScrolled={isListingScrolled}>
                    <ListingHeadersTabs
                        tabs={COUPON_LISTING_TABS}
                        activeTabId={activeCouponTab}
                        onTabChange={onCouponTabChange}
                        onTabsImpression={onTabsImpression}
                    />
                </TabbedListingTabs>
                <TabbedListingScroll $isEmpty={isCouponListingEmpty}>
                    <ElementObserver
                        onViewEnter={unsetListingScrolled}
                        onViewExit={setListingScrolled}
                        observerStyle={ObserverNoWidthStyles}
                    >
                        <div />
                    </ElementObserver>
                    <CouponRendererContext.Provider value={couponRendererContextValue}>
                        <CouponListingBody
                            isFetching={isFetching}
                            cardList={cardList}
                            emptyState={isCouponListingEmpty ? emptyState : null}
                            paymentMethodTabs={paymentMethodTabs}
                            selectedPaymentMethodTabIds={selectedPaymentMethodTabIds}
                            onPaymentMethodTabClick={onPaymentMethodTabClick}
                            onPaymentMethodSlicersImpression={onPaymentMethodSlicersImpression}
                            onOffersListingImpression={onOffersListingImpression}
                        />
                    </CouponRendererContext.Provider>
                </TabbedListingScroll>
            </TabbedListingLayout>

            {enterCouponCode.isOpen && (
                <EnterCouponCodeHalfCard
                    root={`#${COUPON_LINKING_CONTAINER_ROOT_ID}`}
                    texts={ENTER_COUPON_CODE_HALF_CARD_TEXTS}
                    {...enterCouponCode.halfCardProps}
                />
            )}

            {children}

            <div id={COUPON_LINKING_CONTAINER_ROOT_ID} />
            {isLinkingUiMounted && (
                <PaymentOffersInstrumentLinkingLazy
                    linkingContainerRootId={COUPON_LINKING_CONTAINER_ROOT_ID}
                    cartTotal={cartTotal}
                    {...linkingProps}
                />
            )}
        </CouponUIWrapper>
    );
});