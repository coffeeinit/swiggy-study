import TurboPaymentCartWrapperEager from "./TurboPaymentCartWrapper";
import { TurboPaymentCartWrapperLazy } from "./TurboPaymentCartWrapperLazy";

export const TurboPaymentCartWrapper = typeof __ASYNC_PAYMENT_CART__ !== "undefined" && __ASYNC_PAYMENT_CART__
    ? TurboPaymentCartWrapperLazy
    : TurboPaymentCartWrapperEager;
