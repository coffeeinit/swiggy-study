/* eslint-disable @typescript-eslint/naming-convention */
import {
    ICouponsAPIResponse,
    NativeLocalCart,
    MRONativeLocalCart,
    ReviewedCartApiResponse,
    EventStatusResponse,
    JobSubmitResponse,
    JobStatusResponse,
    PreSignedUrlResponse,
    MROReviewedCartApiResponse,
    CART_STATUS_CODES,
} from "@swiggy-private/cart-types";
import {
    CouponPageType,
    GlobalHeaderState,
    SwgyHeaderKeysList,
    addAdditionalHeadersToPLAPI,
    setCartTypeInSession,
} from "@swiggy-private/checkout-core";
import { ApiResponse } from "@cart-client/interfaces/Api";
import { CartSuggestionsRequest, CartSuggestionsResponse } from "@cart-client/interfaces/CartSuggestions";

// helpers
import { makeDownstreamApiCall } from "@cart-client/utils/Api";
import { getUpdateCartParams } from "@cart-client/helpers/ApiHelper";
import { getGandalfApiHeaders } from "@cart-client/helpers/gandalfApiHeaders";
import { isEmpty } from "@swiggy-private/js-utils";
import { isEmptyCartWithStealDealCheck } from "@cart-client/helpers/StealDealCart";
import { DOWNSTREAM_HOSTS } from "@cart-client/constants/Hosts";
import { isMROFlow } from "@cart-client/helpers/MROFoodCart";
import { clearLoggedInUserHeadersFromAllStorages } from "@cart-client/helpers/Header";
import { isSessionExpiredGuestCartRetryEnabled } from "@cart-client/helpers/CheckoutWebXp";

const ENDPOINT = {
    APPLY_COUPON_PUBLIC: "/api/v3/apply-coupon",
    UPDATE_CART_PUBLIC: "/api/v3/update-cart",
    FLUSH_CART: "/api/v3/flush-cart",
    UPDATE_GUEST_CART: "/api/v3/update-guest-cart",
    FETCH_COUPONS: "/api/v3/fetch-coupons",
    EVENT_STATUS: "/api/v1/events/event-status",
    PRE_SIGNED_URL: "/api/presignedurl",
    JOB_SUBMIT: "/api/job/submit",
    JOB_STATUS: "/api/job/checkstatus",
    LOG_CART_EVENT: "/api/v3/log-update-cart-event",
    CART_SUGGESTIONS: "/api/v1/cart/suggestions",
};

export interface UpdateCartPublicOptions {
    hasRetriedAsGuestAfterSessionExpired?: boolean;
}

// Same host and default headers as updateCartPublic (makeDownstreamApiCall adds them from GlobalHeaderState).
export async function fetchCartSuggestions(
    apiHost: string,
    params: CartSuggestionsRequest,
): Promise<ApiResponse<CartSuggestionsResponse>> {
    return makeDownstreamApiCall<ApiResponse<CartSuggestionsResponse>>({
        apiHost,
        endpoint: ENDPOINT.CART_SUGGESTIONS,
        bodyParams: { ...params },
        options: { method: "POST" },
    });
}

export async function updateCartPublic<T = ApiResponse<ReviewedCartApiResponse | MROReviewedCartApiResponse>>(
    apiHost: string,
    params: NativeLocalCart | MRONativeLocalCart,
    options: UpdateCartPublicOptions = {},
): Promise<T> {
    const { hasRetriedAsGuestAfterSessionExpired = false } = options;
    const isMROCart = isMROFlow();
    // If cart is empty and is guest cart, return success directly
    const isGuest =
        isEmpty(GlobalHeaderState.getHeader(SwgyHeaderKeysList.userId)) ||
        isEmpty(GlobalHeaderState.getHeader(SwgyHeaderKeysList.token));

    // Use steal deal logic: cart is "empty" if it contains only steal deal items or is truly empty
    // for MRO cart the same helper is extended to verify if all child carts are empty
    const isEmptyCart = isEmptyCartWithStealDealCheck(params, isMROCart);

    if (isEmptyCart && isGuest) {
        setCartTypeInSession({});
        return Promise.resolve({
            statusCode: 0,
            data: {} as ReviewedCartApiResponse,
        } as unknown as T);
    }
    let httpMethod = "POST";
    let endpoint = ENDPOINT.UPDATE_CART_PUBLIC;
    let bodyParams = isMROCart ? params : getUpdateCartParams(params);
    if (isEmptyCart) {
        endpoint = ENDPOINT.FLUSH_CART;
        httpMethod = "DELETE";
        bodyParams = {};
    } else if (isGuest) {
        endpoint = ENDPOINT.UPDATE_GUEST_CART;
    }

    const response = await makeDownstreamApiCall<ApiResponse<ReviewedCartApiResponse | MROReviewedCartApiResponse>>({
        apiHost,
        endpoint,
        bodyParams: bodyParams,
        options: { method: httpMethod },
        onResponseCb: (res) => {
            const cartResponse = res as ApiResponse<ReviewedCartApiResponse>;
            setCartTypeInSession(cartResponse?.data ?? {});
            // we only want to set cart type in session. Hence retruning empty object
            return {};
        },
    });

    const wasLoggedInUpdateCart =
        endpoint === ENDPOINT.UPDATE_CART_PUBLIC && response?.statusCode === CART_STATUS_CODES.SESSION_EXPIRED;

    if (wasLoggedInUpdateCart && !hasRetriedAsGuestAfterSessionExpired && isSessionExpiredGuestCartRetryEnabled()) {
        clearLoggedInUserHeadersFromAllStorages();
        return updateCartPublic(apiHost, params, {
            hasRetriedAsGuestAfterSessionExpired: true,
        });
    }

    return response as unknown as T;
}

interface ApplyCouponMROExtraParams {
    restaurantId?: string | number;
    // MRO: in case of coupon clashes where a coupon TRYNEW (example) was added to RX1 now if the user tries to add the same coupon on RX2
    // we will show a popup to ask consent to remove coupon from RX1 and apply to RX2, the second apply-coupon call will have this flag true,
    isUserConsentProvidedForMROSwitch?: boolean;
    // MRO: this call does not send child_carts, so the server needs the RX order from the last update-cart response
    // to return the child carts in the same order
    cartRxIdRenderOrder?: string[];
}

export async function applyCouponPublic<T = ApiResponse<ReviewedCartApiResponse | MROReviewedCartApiResponse>>(
    apiHost: string,
    couponCode: string,
    extraParams?: ApplyCouponMROExtraParams,
): Promise<T> {
    const { restaurantId, isUserConsentProvidedForMROSwitch = false, cartRxIdRenderOrder } = extraParams ?? {};
    const response = await makeDownstreamApiCall<ApiResponse<ReviewedCartApiResponse | MROReviewedCartApiResponse>>({
        apiHost,
        endpoint: ENDPOINT.APPLY_COUPON_PUBLIC,
        bodyParams: {
            coupon_code: couponCode,
            // restaurantId is needed in MRO Flows to decide which RX coupons is to be removed
            ...(!isEmpty(restaurantId) ? { restaurant_id: String(restaurantId) } : {}),
            ...(isUserConsentProvidedForMROSwitch ? { user_coupon_removal_consent: true } : {}),
            ...(!isEmpty(cartRxIdRenderOrder) ? { cart_rxid_render_order: cartRxIdRenderOrder } : {}),
        },
        options: {
            method: "POST",
        },
    });
    return response as unknown as T;
}

export async function fetchCouponsPublic({
    apiHost,
    cartValue,
    restaurantId,
    couponCode = "",
    subpage = CouponPageType.RESTAURANT_COUPON_LISTING,
    isNewPORFlow = false,
    childCartCount,
}: {
    apiHost: string;
    cartValue: string;
    restaurantId: string;
    couponCode?: string;
    subpage?: CouponPageType;
    isNewPORFlow?: boolean;
    childCartCount?: number;
}): Promise<ICouponsAPIResponse> {
    const params: Record<string, string> = {
        source_page: "cart",
        restaurant_id: restaurantId,
        cart_value: cartValue,
        coupon_code: couponCode,
        lat: GlobalHeaderState.getHeader(SwgyHeaderKeysList.lat),
        lng: GlobalHeaderState.getHeader(SwgyHeaderKeysList.lng),
        sub_page: isNewPORFlow ? subpage : "",
    };

    // childCartCount is needed in MRO Flows, this is needed to understand MRO, AIP, MRO + AIP cases in discounting
    if (!isEmpty(childCartCount)) {
        params.child_cart_count = String(childCartCount);
    }

    if (isNewPORFlow) {
        params.tabbed_coupon_listing = "true";
    }

    const response = await makeDownstreamApiCall<ICouponsAPIResponse>({
        apiHost,
        endpoint: ENDPOINT.FETCH_COUPONS,
        searchParams: params,
        options: {
            method: "GET",
            headers: addAdditionalHeadersToPLAPI(),
        },
    });

    return response;
}

export async function logUpdateCartEvent(apiHost: string): Promise<void> {
    await makeDownstreamApiCall<void>({
        apiHost,
        endpoint: ENDPOINT.LOG_CART_EVENT,
        bodyParams: {},
        options: { method: "POST" },
    });
}

export async function fetchEventStatusPublic(): Promise<EventStatusResponse> {
    const response = await makeDownstreamApiCall<EventStatusResponse>({
        apiHost: DOWNSTREAM_HOSTS.PARTNER_REWARDS_HOST,
        endpoint: ENDPOINT.EVENT_STATUS,
        bodyParams: {
            event_names: ["FLOATY_TYPE_IPL"],
        },
        options: {
            method: "POST",
        },
    });
    return response;
}

export async function fetchPreSignedUrl(): Promise<PreSignedUrlResponse> {
    const response = await makeDownstreamApiCall<PreSignedUrlResponse>({
        apiHost: DOWNSTREAM_HOSTS.GANDALF_HOST,
        endpoint: ENDPOINT.PRE_SIGNED_URL,
        excludeDefaultHeaders: true,
        options: {
            method: "GET",
            headers: getGandalfApiHeaders(),
        },
    });
    return response;
}

export async function postJobSubmit(preSignedUrl: string, requestId: string): Promise<JobSubmitResponse> {
    const response = await makeDownstreamApiCall<JobSubmitResponse>({
        apiHost: DOWNSTREAM_HOSTS.GANDALF_HOST,
        endpoint: ENDPOINT.JOB_SUBMIT,
        bodyParams: {
            presigned_url: preSignedUrl,
            request_id: requestId,
        },
        excludeDefaultHeaders: true,
        options: {
            method: "POST",
            headers: getGandalfApiHeaders(),
        },
    });
    return response;
}

export async function fetchJobStatus(requestId: string): Promise<JobStatusResponse> {
    const response = await makeDownstreamApiCall<JobStatusResponse>({
        apiHost: DOWNSTREAM_HOSTS.GANDALF_HOST,
        endpoint: ENDPOINT.JOB_STATUS,
        bodyParams: {
            request_id: requestId,
        },
        excludeDefaultHeaders: true,
        options: {
            method: "POST",
            headers: getGandalfApiHeaders(),
        },
    });
    return response;
}
