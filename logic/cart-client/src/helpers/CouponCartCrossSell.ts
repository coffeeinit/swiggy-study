/* eslint-disable @typescript-eslint/naming-convention */
import { GlobalHeaderState, SwgyHeaderKeysList } from "@swiggy-private/checkout-core";
import { LocalStorage } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import {
    ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY,
    AdsCartVoucherCrossSellWidgetRequest,
    AdsCartVoucherOfferAppliedPopup,
    CouponCartCrossSellContent,
    CouponCartCrossSellState,
    CouponModalIds,
    MRONativeLocalCart,
    NativeLocalCart,
    PL_WIDGET_TYPES,
    ReviewedCartApiResponse,
    TDSuccessCardType,
    TradeDiscountSuccessCard,
} from "@swiggy-private/cart-types";
import { ReviewedCart } from "@cart-client/interfaces/Cart";
import { MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";
import { StoredAdsCartVoucherManualRemove } from "@cart-client/interfaces/CouponCartCrossSell";
import {
    ADS_CART_VOUCHER_CROSS_SELL_MANUAL_REMOVE_KEY,
} from "@cart-client/constants/index";

export const getCouponCartCrossSellContent = (
    data?: ReviewedCartApiResponse | null,
): CouponCartCrossSellContent | undefined => {
    const card = data?.cards?.find((item) => item["widget-type"] === PL_WIDGET_TYPES.ADS_CART_VOUCHER_CROSS_SELL);
    if (card?.["widget-type"] !== PL_WIDGET_TYPES.ADS_CART_VOUCHER_CROSS_SELL) {
        return undefined;
    }
    return card.details?.content;
};

export const getAdsCartVoucherOfferAppliedPopup = (
    cartResponse: ReviewedCart | MROReviewedCart | null,
): AdsCartVoucherOfferAppliedPopup | null => {
    return cartResponse?.data?.ads_cart_voucher_offer_applied_popup ?? null;
};

export const isCouponCartCrossSellLocked = (content?: CouponCartCrossSellContent): boolean => {
    return content?.state === CouponCartCrossSellState.LOCKED;
};

export const isCouponCartCrossSellUnlocked = (content?: CouponCartCrossSellContent): boolean => {
    return content?.state === CouponCartCrossSellState.UNLOCKED;
};

export const isCouponCartCrossSellRedeemed = (content?: CouponCartCrossSellContent): boolean => {
    return content?.state === CouponCartCrossSellState.REDEEMED;
};

/** Show for locked / unlocked / redeemed whenever offer_id is present. */
export const shouldShowCouponCartCrossSellWidget = (content?: CouponCartCrossSellContent): boolean => {
    return !isEmpty(content?.offer_id);
};

export const isCouponCartCrossSellPopupActive = (enabledOverlayId: string) =>
    enabledOverlayId === CouponModalIds.ADS_CART_VOUCHER_CROSS_SELL;

export { ADS_CART_VOUCHER_CROSS_SELL_POPUP_FREQUENCY_KEY } from "@cart-client/constants/index";

/** Session id from request headers (updated by cart Api interceptor). */
export const resolveVoucherCrossSellSid = (): string =>
    String(GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid) || "");

const readManualRemoveRaw = (): StoredAdsCartVoucherManualRemove | null => {
    const stored = LocalStorage.getItem<StoredAdsCartVoucherManualRemove | null>(
        ADS_CART_VOUCHER_CROSS_SELL_MANUAL_REMOVE_KEY,
        null,
    );
    if (isEmpty(stored)) {
        return null;
    }
    return stored;
};

const writeManualRemove = (
    value: Pick<StoredAdsCartVoucherManualRemove, "offer_id" | "isRemove" | "customer_optin">,
): void => {
    LocalStorage.setItem(ADS_CART_VOUCHER_CROSS_SELL_MANUAL_REMOVE_KEY, {
        ...value,
        sid: resolveVoucherCrossSellSid(),
    } satisfies StoredAdsCartVoucherManualRemove);
};

/**
 * When `sid` changes, reset manual-remove state for the current cart offer (new app session).
 * Requires cart `offer_id` to write the reset payload.
 */
export const reconcileManualRemoveForSid = (
    options: { cartOfferId?: string } = {},
): StoredAdsCartVoucherManualRemove | null => {
    const stored = readManualRemoveRaw();
    if (isEmpty(stored)) {
        return null;
    }

    const currentSid = resolveVoucherCrossSellSid();
    if (isEmpty(currentSid) || stored.sid === currentSid) {
        return stored;
    }

    const offerId = options.cartOfferId;
    if (isEmpty(offerId)) {
        return null;
    }

    const reset: StoredAdsCartVoucherManualRemove = {
        offer_id: offerId!,
        isRemove: false,
        customer_optin: false,
        sid: currentSid,
    };
    LocalStorage.setItem(ADS_CART_VOUCHER_CROSS_SELL_MANUAL_REMOVE_KEY, reset);
    return reset;
};

const readManualRemove = (): StoredAdsCartVoucherManualRemove | null => {
    const stored = readManualRemoveRaw();
    if (isEmpty(stored)) {
        return null;
    }

    const currentSid = resolveVoucherCrossSellSid();
    if (!isEmpty(currentSid) && !isEmpty(stored.sid) && stored.sid !== currentSid) {
        return null;
    }
    if (!isEmpty(currentSid) && isEmpty(stored.sid)) {
        return null;
    }

    return stored;
};

/** True when this offer_id was manually removed (`isRemove: true`). */
export const getManualRemoveFlag = (offerId?: string): boolean => {
    if (isEmpty(offerId)) return false;
    const stored = readManualRemove();
    return stored?.offer_id === offerId && stored.isRemove === true;
};

/** True when user re-added via ADD after a prior remove (`customer_optin: true` while isRemove stays true). */
export const getCustomerOptInFlag = (offerId?: string): boolean => {
    if (isEmpty(offerId)) return false;
    const stored = readManualRemove();
    return stored?.offer_id === offerId && stored.isRemove === true && stored.customer_optin === true;
};

/**
 * Seed `{ offer_id, isRemove: false }` on get-cart / cart sync when missing or for a new offer.
 * Never overwrites an existing entry for the same offer_id.
 * Never downgrades `isRemove: true` when the cart briefly reports a different offer_id.
 */
export const ensureManualRemoveFlagDefault = (offerId?: string): void => {
    if (isEmpty(offerId)) return;

    const current = readManualRemove();
    if (current?.offer_id === offerId) {
        return;
    }
    // Keep remove if offer_id churns after remove (BE re-issue).
    if (current?.isRemove === true) {
        return;
    }

    writeManualRemove({
        offer_id: offerId!,
        isRemove: false,
        customer_optin: false,
    });
};

/**
 * Mark offer as manually removed (`isRemove: true`).
 * Also clears in-session customer opt-in (including when user removes again after re-adding).
 */
export const setManualRemoveFlag = (offerId: string | undefined, value: boolean): void => {
    if (isEmpty(offerId) || value !== true) return;

    writeManualRemove({
        offer_id: offerId!,
        isRemove: true,
        customer_optin: false,
    });
};

/**
 * After ADD post-remove: keep `isRemove: true` and persist `customer_optin` for later update-cart calls.
 */
export const setCustomerOptInAfterRemove = (offerId: string | undefined): void => {
    if (isEmpty(offerId) || !getManualRemoveFlag(offerId)) return;

    writeManualRemove({
        offer_id: offerId!,
        isRemove: true,
        customer_optin: true,
    });
};

/** Clears persisted opt-in immediately (e.g. on REMOVE before the update-cart call). */
export const clearCustomerOptInAfterRemove = (offerId: string | undefined): void => {
    if (isEmpty(offerId) || !getManualRemoveFlag(offerId)) return;

    writeManualRemove({
        offer_id: offerId!,
        isRemove: true,
        customer_optin: false,
    });
};

/**
 * After get-cart / cart refresh: seed manual_remove default when BE sends the widget.
 */
export const ensureCouponCartCrossSellManualRemoveFromCart = (data?: ReviewedCartApiResponse | null): void => {
    const content = getCouponCartCrossSellContent(data);
    const offerId = content?.offer_id;

    if (!shouldShowCouponCartCrossSellWidget(content) || isEmpty(offerId)) {
        return;
    }

    reconcileManualRemoveForSid({ cartOfferId: offerId });
    ensureManualRemoveFlagDefault(offerId);
};

/**
 * Builds ads_cart_voucher_cross_sell_widget for update-cart.
 * - Sticky (no 2nd arg): qty/tip/menu transition — opt-in from localStorage after a prior remove; else auto-apply.
 * - CTA (`customerOptIn` true/false): ADD / REMOVE click — opt-in is explicit.
 */
export const buildAdsCartVoucherCrossSellWidgetRequest = (
    offerId: string,
    customerOptIn?: boolean,
): AdsCartVoucherCrossSellWidgetRequest => {
    const isManuallyRemoved = getManualRemoveFlag(offerId);
    return {
        offer_id: offerId,
        customer_optin: customerOptIn ?? (isManuallyRemoved && getCustomerOptInFlag(offerId)),
        disable_auto_apply: isManuallyRemoved || customerOptIn === false,
    };
};

/**
 * Fills sticky voucher from committed localCart when update payload omitted it (partial doUpdateCart).
 */
export const mergeAdsCartVoucherCrossSellWidgetFromLocalCart = <
    T extends NativeLocalCart | MRONativeLocalCart,
>(
    updateCartData: T,
    localCart?: NativeLocalCart | MRONativeLocalCart | null,
): T => {
    const updateWidget = updateCartData[ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY];
    const localWidget = localCart?.[ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY];

    if (!isEmpty(updateWidget?.offer_id) || isEmpty(localWidget?.offer_id)) {
        return updateCartData;
    }

    return {
        ...updateCartData,
        [ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY]: localWidget,
    };
};

/**
 * Attaches sticky voucher payload when offer_id is on the request, on the reviewed cart,
 * or in localStorage after a manual remove (menu → cart, native local cart has no widget).
 * Preserves an explicit caller-provided widget (e.g. remove before LS sticky commit).
 */
export const attachAdsCartVoucherCrossSellWidgetToUpdatePayload = <
    T extends NativeLocalCart | MRONativeLocalCart,
>(
    params: T,
    reviewedCartData?: ReviewedCartApiResponse | null,
): T => {
    const provided = params[ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY];
    const storedRemove = readManualRemove();
    const storedRemovedOfferId =
        storedRemove?.isRemove === true && !isEmpty(storedRemove.offer_id) ? storedRemove.offer_id : undefined;
    const offerId =
        provided?.offer_id ||
        getCouponCartCrossSellContent(reviewedCartData)?.offer_id ||
        storedRemovedOfferId;

    if (isEmpty(offerId)) {
        return params;
    }

    if (provided?.offer_id) {
        const isExplicitRemove =
            provided.customer_optin === false && provided.disable_auto_apply === true;
        // Honour REMOVE only when session isRemove is set; otherwise normalize stale localCart payloads.
        if (isExplicitRemove) {
            if (getManualRemoveFlag(offerId)) {
                return params;
            }
            return {
                ...params,
                [ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY]: buildAdsCartVoucherCrossSellWidgetRequest(offerId),
            };
        }
        if (provided.disable_auto_apply === true && !getManualRemoveFlag(offerId)) {
            return {
                ...params,
                [ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY]: buildAdsCartVoucherCrossSellWidgetRequest(offerId),
            };
        }
        // Session manual-remove wins over a stale opt-in widget synced onto localCart.
        if (getManualRemoveFlag(offerId)) {
            return {
                ...params,
                [ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY]: buildAdsCartVoucherCrossSellWidgetRequest(offerId),
            };
        }
        // Preserve explicit caller override (e.g. ADD before LS sticky commit).
        return params;
    }

    return {
        ...params,
        [ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY]: buildAdsCartVoucherCrossSellWidgetRequest(offerId),
    };
};

/** Maps voucher unlock popup payload to shared DelightPopup (generic referral card) shape. */
export const mapAdsCartVoucherPopupToDelightData = (
    popup: AdsCartVoucherOfferAppliedPopup,
): TradeDiscountSuccessCard => {
    let headerImage = "";
    if (popup.header_image) {
        try {
            headerImage = decodeURIComponent(popup.header_image);
        } catch {
            headerImage = popup.header_image;
        }
    }
    const logoId = headerImage ? `{{img|90px|90px|${headerImage}}}` : "";

    return {
        is_reward_offer: true,
        logo_id: logoId,
        title: popup.title,
        subtitle: popup.sub_title || "",
        savings: "",
        cta: {
            text: popup.cta?.text || "Yay!",
            color: "primary",
        },
        td_success_card_type: TDSuccessCardType.OFFER_CARD_TYPE_TITLE_EMPHASIS,
    };
};
