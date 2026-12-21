import { PaymentRoutesLazy } from "./PaymentRoutesLazy";
import { PaymentRoutes as PaymentRoutesEager } from "./PaymentRoutes";

export const PaymentRoutes = typeof __ASYNC_PAYMENT_CART__ !== "undefined" && __ASYNC_PAYMENT_CART__ ? PaymentRoutesLazy : PaymentRoutesEager;
