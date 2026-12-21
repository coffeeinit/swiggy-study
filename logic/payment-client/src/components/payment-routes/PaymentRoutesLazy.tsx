import React, { ComponentType, ReactElement } from "react";
import { createLazyBoundary, PaymentPageLoadingShimmer } from "@swiggy-private/core-ui";
import { ASYNC_PAYMENT_SURFACE, CheckoutRoute, withChunkLoadNR } from "@swiggy-private/checkout-core";
import { RouteProps } from "@payment-client/interfaces/Router";
import PaymentRouteFallback from "./PaymentRouteFallback";

// Every route below is reached only after the async `payment_main` chunk loads.
// createLazyBoundary defaults to `<Suspense fallback={null}>`, so without an
// explicit fallback a cart user tapping "Proceed to Pay" before the chunk
// resolves sees a blank screen on the money path. Give every route the shared
// payment shimmer (the same fallback the standalone Payment.tsx boundary uses).
// PaymentPageLoadingShimmer lives in core-ui (the shared_ui chunk already in the
// cart's initial graph), so this adds no cart-bundle cost.
// withChunkLoadNR records chunk request/load/failure health to NR (observability
// only); all routes share one PAYMENT_ROUTES surface since they share the chunk.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lazyRoute = <P = any,>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    loader: () => Promise<{ default: ComponentType<any> }>,
    fallback: ReactElement = <PaymentPageLoadingShimmer />,
): ComponentType<P> => createLazyBoundary<P>(withChunkLoadNR(ASYNC_PAYMENT_SURFACE.PAYMENT_ROUTES, loader), fallback);

const RedirectPage = lazyRoute<RouteProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/redirect-page"
    ).then((m) => ({ default: m.RedirectPage })),
);

// The Payment Options page is a full screen that slides in over the cart or bill page. Its fallback
// fills the route with the page's layout background so that screen does not show through the shimmer.
// Other routes keep the bare shimmer: some (Turbo place order, confirm) sit over the cart.
const ShowPayments = lazyRoute(
    () =>
        import(
            /* webpackChunkName: "payment_main" */
            "@payment-client/components/show-payments"
        ).then((m) => ({ default: m.ShowPayments })),
    <PaymentRouteFallback />,
);

const PaymentRenderer = lazyRoute(
    () =>
        import(
            /* webpackChunkName: "payment_main" */
            "@payment-client/components/show-payments/components/payment-renderer"
        ).then((m) => ({ default: m.PaymentRenderer })),
    <PaymentRouteFallback />,
);

const PaymentLinkPayLater = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/link-paylater"
    ).then((m) => ({ default: m.PaymentLinkPayLater })),
);

const LinkPaylaterFullPage = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/link-paylater/link-full-page-view/LinkFullPage"
    ).then((m) => ({ default: m.default })),
);

const AddNewCardPayment = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/add-new-card"
    ).then((m) => ({ default: m.AddNewCardPayment })),
);

const PaymentVerifyVpa = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/verify-vpa"
    ).then((m) => ({ default: m.PaymentVerifyVpa })),
);

const NetBankingMoreBanks = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/more-banks"
    ).then((m) => ({ default: m.NetBankingMoreBanks })),
);

const VpaTimer = lazyRoute<RouteProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/vpa-timer"
    ).then((m) => ({ default: m.VpaTimer })),
);

const PaymentTxnStatusPoller = lazyRoute<RouteProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/upi-intent-poller"
    ).then((m) => ({ default: m.PaymentTxnStatusPoller })),
);

const MorePaymentGroups = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/more-payment-groups"
    ).then((m) => ({ default: m.MorePaymentGroups })),
);

const MorePaymentMethods = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/more-payment-methods"
    ).then((m) => ({ default: m.MorePaymentMethods })),
);

const ConfirmOrder = lazyRoute<RouteProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/confirm-order"
    ).then((m) => ({ default: m.ConfirmOrder })),
);

const DirectPlaceOrder = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/direct-place-order"
    ).then((m) => ({ default: m.DirectPlaceOrder })),
);

const TurboPlaceOrder = lazyRoute<RouteProps<{ selectedTurboMethod: string }>>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/turbo-place-order"
    ).then((m) => ({ default: m.TurboPlaceOrder })),
);

const ReviewBillDetailsRenderer = lazyRoute<RouteProps>(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/review-bill-details-renderer"
    ).then((m) => ({ default: m.default })),
);

const SwiggyMoneyPaymentsContainer = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/swiggy-money-payments/SwiggyMoneyPaymentsContainer"
    ).then((m) => ({ default: m.SwiggyMoneyPaymentsContainer })),
);

const AddSwiggyMoneyContainer = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/swiggy-money-payments"
    ).then((m) => ({ default: m.AddSwiggyMoneyContainer })),
);

const VerifyWalletLinkOTP = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/verify-wallet-link-otp"
    ).then((m) => ({ default: m.VerifyWalletLinkOTP })),
);

const LinkWalletWithNumber = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/link-wallet-with-number"
    ).then((m) => ({ default: m.LinkWalletWithNumber })),
);

const PaymentOffers = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/payment-offers-renderer"
    ).then((m) => ({ default: m.PaymentOffers })),
);

const DineoutDirectPlaceOrder = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/dineout-direct-place-order/DineoutDirectPlaceOrder"
    ).then((m) => ({ default: m.default })),
);

const EmiSelection = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/emi-selection/EmiSelection"
    ).then((m) => ({ default: m.EmiSelection })),
);

const AutopayPaymentFailureScreen = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/autopay-payment-failure-screen"
    ).then((m) => ({ default: m.default })),
);

const LinkPayLaterWithNumber = lazyRoute(() =>
    import(
        /* webpackChunkName: "payment_main" */
        "@payment-client/components/show-payments/components/link-paylater-with-number"
    ).then((m) => ({ default: m.LinkPayLaterWithNumber })),
);

export const PaymentRoutesLazy = [
    <ShowPayments
        name={CheckoutRoute.PAYMENTS}
        indexElement={<PaymentRenderer name={CheckoutRoute.PAYMENTS_INDEX} />}
        key={CheckoutRoute.PAYMENTS}
    >
        <VerifyWalletLinkOTP name={CheckoutRoute.VERIFY_WALLET_LINK_OTP} />
        <LinkWalletWithNumber name={CheckoutRoute.LINK_WALLET_WITH_NUMBER} />
        <PaymentLinkPayLater name={CheckoutRoute.LINK_PAYLATER} />
        <LinkPayLaterWithNumber name={CheckoutRoute.LINK_PAYLATER_MOBILE} />
        <AddNewCardPayment name={CheckoutRoute.ADD_NEW_CARD} />
        <PaymentVerifyVpa name={CheckoutRoute.VERIFY_VPA} />
        <NetBankingMoreBanks name={CheckoutRoute.MORE_BANKS} />
        <VpaTimer name={CheckoutRoute.VPA_TIMER} />
        <PaymentTxnStatusPoller name={CheckoutRoute.PAYMENT_TXN_STATUS_POLLING} />
        <MorePaymentGroups name={CheckoutRoute.MORE_PAYMENT_GROUPS} />
        <MorePaymentMethods name={CheckoutRoute.MORE_PAYMENT_METHODS} />
        <AutopayPaymentFailureScreen name={CheckoutRoute.AUTOPAY_ELIGIBLE_PAYMENT_FAILED} />
        <LinkPaylaterFullPage name={CheckoutRoute.PAYLATER_LINKING_CONFIRMATION} />
        <TurboPlaceOrder name={CheckoutRoute.TURBO_PLACE_ORDER} key={CheckoutRoute.TURBO_PLACE_ORDER} />
        <PaymentOffers name={CheckoutRoute.PAYMENT_OFFERS} />
        <EmiSelection name={CheckoutRoute.EMI_SELECTION} />
        <ReviewBillDetailsRenderer name={CheckoutRoute.REVIEW_ORDER_DETAILS} key={CheckoutRoute.REVIEW_ORDER_DETAILS} />
    </ShowPayments>,

    <SwiggyMoneyPaymentsContainer
        name={CheckoutRoute.ADD_SWIGGY_MONEY}
        indexElement={<AddSwiggyMoneyContainer name={CheckoutRoute.ADD_SWIGGY_MONEY_INDEX} />}
        key={CheckoutRoute.ADD_SWIGGY_MONEY}
    >
        <ShowPayments
            name={CheckoutRoute.SWIGGY_MONEY_PAYMENTS}
            indexElement={<PaymentRenderer name={CheckoutRoute.SWIGGY_MONEY_PAYMENTS} />}
        >
            <AddNewCardPayment name={CheckoutRoute.ADD_NEW_CARD} />
            <NetBankingMoreBanks name={CheckoutRoute.MORE_BANKS} />
            <PaymentTxnStatusPoller name={CheckoutRoute.PAYMENT_TXN_STATUS_POLLING} />
            <MorePaymentMethods name={CheckoutRoute.MORE_PAYMENT_METHODS} />
        </ShowPayments>
    </SwiggyMoneyPaymentsContainer>,
    <ConfirmOrder name={CheckoutRoute.CONFIRM_ORDER} key={CheckoutRoute.CONFIRM_ORDER} />,
    <DirectPlaceOrder name={CheckoutRoute.DIRECT_PLACE_ORDER} key={CheckoutRoute.DIRECT_PLACE_ORDER} />,
    <RedirectPage name={CheckoutRoute.REDIRECT_PAGE} key={CheckoutRoute.REDIRECT_PAGE} />,
    <DineoutDirectPlaceOrder
        name={CheckoutRoute.DINEOUT_DIRECT_PLACE_ORDER}
        key={CheckoutRoute.DINEOUT_DIRECT_PLACE_ORDER}
    />,
];
