// eslint-disable-next-line monorepo/no-internal-import
import CartFooterPaymentWidgetsEager from "@swiggy-private/payment-client/components/turbo-payment/CartFooterPaymentWidgets";
import { CartFooterPaymentWidgetsLazy as CartFooterPaymentWidgetsLazyImpl } from "./CartFooterPaymentWidgetsLazy";

export const CartFooterPaymentWidgetsLazy = typeof __ASYNC_PAYMENT_CART__ !== "undefined" && __ASYNC_PAYMENT_CART__
    ? CartFooterPaymentWidgetsLazyImpl
    : CartFooterPaymentWidgetsEager;
