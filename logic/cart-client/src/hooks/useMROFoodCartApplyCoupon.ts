/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/naming-convention */
// deps
import { useContext, useRef, useCallback, useState, useMemo, useEffect } from "react";

// internal-deps
import {
    ApiContext,
    CheckoutContext,
    CheckoutActionTypes,
    CartOverlaysContext,
    AnalyticsContext,
    recordCustomTrackingNREvent,
    GlobalHeaderState,
    SwgyHeaderKeysList,
    CouponPageType,
    useSessionStorage,
    TURBO_CHECKOUT_UPI_INTENT_METHODS,
    MROFoodCartActionPayload,
    recordNREventInstrumentLinking,
} from "@swiggy-private/checkout-core";
import { useMountedRef, captureError } from "@swiggy-private/core-ui";
import {
    COUPON_GROUP_TYPES,
    CouponInfo,
    ICouponsAPIResponse,
    CroutonIds,
    CroutonPriority,
    ReviewedCartApiResponse,
    MRONativeLocalCart,
    MROChildCart,
    MROCouponClashPopup,
    CouponMessageCardType,
    CouponMessageCardCTAType,
    CouponMessageCard,
} from "@swiggy-private/cart-types";
import { CouponListingPLWidgetTypes, INextBestCoupon, ICouponCard, ICouponCards } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

// helpers
import { isCouponAppliedSuccessfully, isCouponNotApplied, isPORV2Flow } from "@cart-client/helpers/Cart";
import { useCartRendererXP } from "@cart-client/hooks/useCartRendererXP";
import { buildNextCouponSavingsPopupAnalyticsPayload } from "@cart-client/helpers/CouponSavingsPopupAnalytics";
import { logCouponAppliedEvent } from "@cart-client/helpers/Clevertap";
import { randomStringIdGenerator } from "@swiggy-private/core-ui";
import {
    getCouponSuggestionErrorCard,
    isBestCouponGroup,
    isGreatDealCouponGroup,
} from "@cart-client/helpers/CouponListing";
import { getAppliedPaymentCouponCode, isRecommendedCouponGroup } from "@swiggy-private/cart-ui";
import { impressionCartToast } from "@cart-client/analytics/events";
import {
    getMROCartRxRenderOrder,
    getMROChildCartByRestaurantId,
    getMROChildCarts,
    getMROCouponListingFetchTarget,
    getMROPendingDiscountingToastMessage,
} from "@cart-client/helpers/MROFoodCart";
import { prepareInternalWebLocalCartPayloadFromServerAndLocalCart } from "@cart-client/helpers/MROFoodCartPayloadPrep";
import { applyCouponPublic, fetchCouponsPublic } from "@cart-client/apis/publicCart";
import { removeCouponPublic } from "@cart-client/apis/Cart";

// constants
import { ERROR_TEXT, DISCOUNTING_TOAST_DURATION } from "@cart-client/constants/Coupon";
import { CUSTOM_TRACKING_EVENTS, TEXTS } from "@cart-client/constants/MROConstants";

// contexts
import { CartContext } from "@cart-client/contexts/CartContext";

// hooks
import { useMROAnalyticsPayload } from "@cart-client/hooks/useMROAnalyticsPayload";

// reducers
import { CartActionTypes } from "@cart-client/reducers/CartReducer";

// interfaces
import { IFetchCouponsParams } from "@cart-client/hooks/types";
import { CouponSavingsPopupAnalytics, SyncApplyCouponCartParams } from "@cart-client/interfaces/Coupon";
import type { IPLWidgetControllerCards } from "@swiggy-private/dls-react-mxn/dist/WidgetController/PLWidgetController/type";
import { ReviewedCart } from "@swiggy-private/cart-types";
import { CouponListingCouponRemovalPayload, MROReviewedCart } from "@cart-client/interfaces/MROFoodCart";

const useMROFoodCartApplyCoupon = (): {
    syncApplyCouponCart: (params: SyncApplyCouponCartParams) => void;
    showCouponModal: boolean;
    toggleCouponModal: VoidFunction;
    showDelightPopup: boolean;
    togglingDelightPopup: VoidFunction;
    updateCouponState: boolean;
    isFetching: boolean;
    coupons: ICouponCard[] | null;
    isApplyingCoupon: boolean;
    isRemovingCoupon?: boolean;
    errorMessage: string;
    fetchCoupons: ({ restaurantId, cartValue, couponCode, subpage, appliedCouponCodes }: IFetchCouponsParams) => void;
    clearErrorMessage: VoidFunction;
    nextBestCoupon: INextBestCoupon | null;
    resetCouponListingPage: VoidFunction;
    handleCouponListingPageCouponRemove: (payload: CouponListingCouponRemovalPayload) => void;
    tncCoupon?: CouponInfo | null;
    setTncCoupon?: (coupon: CouponInfo | null) => void;
    showPendingDiscountingComms: (restaurantId?: string | number) => void;
    cards: IPLWidgetControllerCards[];
    cardsSubpage?: CouponPageType;
    hasInitiallyFetched: boolean;
    hasApplyCouponInitiated: boolean;
    couponSavingsPopupAnalytics?: CouponSavingsPopupAnalytics;
    lastAppliedCouponRestaurantId?: string | number;
    /** Last listing or cart apply/remove code used to pick the coupon modal success card (not live route payload). */
    lastAppliedCouponCode?: string;
    applyCouponClashPopup?: MROCouponClashPopup;
} => {
    const apiContextValue = useContext(ApiContext);
    const { checkoutState, setCheckoutState } = useContext(CheckoutContext);
    const { impressionEvent } = useContext(AnalyticsContext);
    const [updateCouponState, setUpdateCouponState] = useState<boolean>(false);
    const [coupons, setCoupons] = useState<ICouponCard[] | null>(null);
    const [nextBestCoupon, setNextBestCoupon] = useState<INextBestCoupon | null>(null);
    // cards and the sub_page they were fetched for are stored together so tabbed listing can bucket them per tab
    const [cardsState, setCardsState] = useState<{ cards: IPLWidgetControllerCards[]; subpage?: CouponPageType }>({
        cards: [],
    });
    const [isFetching, setFetching] = useState<boolean>(false);
    const hasInitiallyFetched = useRef<boolean>(false);
    const fetchCouponsRequestIdRef = useRef<number>(0);
    const [suggestedCoupons, setSuggestedCoupons] = useState<string[]>([]);
    const [isApplyingCoupon, setApplyingCoupon] = useState<boolean>(false);
    const [isRemovingCoupon, setRemovingCoupon] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [tncCoupon, setTncCoupon] = useState<CouponInfo | null>(null);
    const { cartState, setCartState } = useContext(CartContext);
    const { registerCrouton } = useContext(CartOverlaysContext);
    const { reviewedCart: cartResponse } = cartState;
    // MRO always sends sub_page, only the XP-on users get the tabbed listing
    const { porFlowXP } = useCartRendererXP(cartResponse);
    const isNewPORXP = isPORV2Flow(porFlowXP);
    const cartRxIdRenderOrder = useMemo(() => getMROCartRxRenderOrder(cartResponse as MROReviewedCart), [cartResponse]);
    const [showCouponModal, setShowCouponModal] = useState<boolean>(false);
    const [showDelightPopup, setShowDelightPopup] = useState<boolean>(false);
    // Tracks which child cart apply-coupon was requested for, so success/error
    // cards can be read from that child (not parent) while the modal is open.
    const [lastAppliedCouponRestaurantId, setLastAppliedCouponRestaurantId] = useState<string | number | undefined>();
    const lastAppliedCouponMatchRef = useRef<{ couponCode?: string; restaurantId?: string | number }>({});
    const listingPayloadCouponCodeRef = useRef<string | undefined>();
    const ignoreListingPayloadSnapshotRef = useRef(false);
    const [lastAppliedCouponCode, setLastAppliedCouponCode] = useState<string | undefined>();
    const pushLastAppliedCouponMatch = useCallback((match: { couponCode?: string; restaurantId?: string | number }) => {
        lastAppliedCouponMatchRef.current = match;
        setLastAppliedCouponCode(match.couponCode);
    }, []);
    const clearLastAppliedCouponMatch = useCallback(() => {
        lastAppliedCouponMatchRef.current = {};
        listingPayloadCouponCodeRef.current = undefined;
        ignoreListingPayloadSnapshotRef.current = true;
        setLastAppliedCouponCode(undefined);
    }, []);
    const [applyCouponClashPopup, setApplyCouponClashPopup] = useState<MROCouponClashPopup | undefined>();
    const hasApplyCouponInitiated = useRef<boolean>(false);
    const [couponSavingsPopupAnalytics, setCouponSavingsPopupAnalytics] = useState<
        CouponSavingsPopupAnalytics | undefined
    >();
    const { analytics: mroAnalytics } = useMROAnalyticsPayload();

    // Listing -> cart carries `appliedCouponCode` on route payload once; snapshot it here instead of reading payload on every render.
    useEffect(() => {
        if (checkoutState.type !== CheckoutActionTypes.SHOW_MRO_FOOD_CART || ignoreListingPayloadSnapshotRef.current) {
            return;
        }
        const code = (checkoutState.payload as MROFoodCartActionPayload | undefined)?.appliedCouponCode;
        if (isEmpty(code) || listingPayloadCouponCodeRef.current === code) {
            return;
        }
        listingPayloadCouponCodeRef.current = code;
        pushLastAppliedCouponMatch({ couponCode: code, restaurantId: lastAppliedCouponRestaurantId });
    }, [checkoutState.type, checkoutState.payload, lastAppliedCouponRestaurantId, pushLastAppliedCouponMatch]);
    // A payment coupon change can alter the single_click UPI intent methods, so turbo checkout re-evaluates them
    // (same as the BAU apply hook).
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_, setTurboUpiMethods] = useSessionStorage(TURBO_CHECKOUT_UPI_INTENT_METHODS, null);

    // check if the coupon error card is of type ERROR_CARD_TYPE_CONFLICTING_OFFER_APPLIED and the cta type is CTA_TYPE_APPLY
    const enableApplyCouponClashPopup = useCallback((couponError: CouponMessageCard) => {
        return (
            couponError.type === CouponMessageCardType.ERROR_CARD_TYPE_CONFLICTING_OFFER_APPLIED &&
            couponError.cta?.type === CouponMessageCardCTAType.CTA_TYPE_APPLY
        );
    }, []);

    const apiCallRef = useRef(false);
    const isMountedRef = useMountedRef();

    const apiHost = apiContextValue.host.unwrap();

    const apiSuccess = useCallback(
        (
            cartResponse: MROReviewedCart,
            restaurantId?: string | number,
            couponCode?: string,
        ): CouponMessageCard | undefined => {
            apiCallRef.current = false;
            // No restaurant id means the coupon was applied on the parent cart (a payment coupon).
            const isParentLevelCoupon = isEmpty(restaurantId);
            // The parent cart for a payment coupon, else the child cart of the restaurant the coupon was applied on.
            const couponScopedCart = (
                isParentLevelCoupon
                    ? cartResponse?.data
                    : getMROChildCartByRestaurantId(cartResponse, String(restaurantId))
            ) as MROChildCart | undefined;
            if (isMountedRef.current && !isEmpty(couponScopedCart)) {
                const scopedReviewedCart = couponScopedCart as unknown as ReviewedCartApiResponse;
                const appliedCouponCode = isParentLevelCoupon
                    ? getAppliedPaymentCouponCode(scopedReviewedCart)
                    : couponScopedCart.coupon_code;

                if (isCouponAppliedSuccessfully(scopedReviewedCart)) {
                    logCouponAppliedEvent({ data: couponScopedCart } as unknown as ReviewedCart);
                    // an empty restaurant id can also be a bug: a payment coupon that applied successfully must be the
                    // code that was sent, so log when it is not
                    if (
                        isParentLevelCoupon &&
                        !isEmpty(couponCode) &&
                        String(appliedCouponCode ?? "")
                            .trim()
                            .toLowerCase() !== String(couponCode).trim().toLowerCase()
                    ) {
                        recordNREventInstrumentLinking({
                            type: "payment_coupon_code_mismatch",
                            couponCode,
                            appliedCouponCode,
                        });
                    }
                    recordCustomTrackingNREvent({
                        action: CUSTOM_TRACKING_EVENTS.COUPON_FLOW_SUCCESS,
                        timestamp: Date.now(),
                        sid: GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid),
                        statusCode: couponScopedCart.statusCode,
                        statusMessage: couponScopedCart.statusMessage,
                        couponCode: appliedCouponCode,
                    });
                }

                if (isCouponNotApplied(scopedReviewedCart)) {
                    return couponScopedCart.coupon_details?.coupon_error_card;
                }
                if (isEmpty(appliedCouponCode)) {
                    recordCustomTrackingNREvent({
                        action: CUSTOM_TRACKING_EVENTS.COUPON_FLOW_REMOVAL_SUCCESS,
                        timestamp: Date.now(),
                        sid: GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid),
                        statusCode: couponScopedCart.statusCode,
                        statusMessage: couponScopedCart.statusMessage,
                    });
                }

                setCartState({
                    type: CartActionTypes.UPDATE_CART,
                    payload: {
                        uniqueIdForCart: randomStringIdGenerator(),
                        localCart: prepareInternalWebLocalCartPayloadFromServerAndLocalCart(
                            cartResponse,
                            cartState?.localCart as MRONativeLocalCart,
                        ),
                        reviewedCart: cartResponse,
                    },
                });
            } else if (isMountedRef.current) {
                // the response has no cart for this coupon scope, so its card and applied code cannot be read
                recordNREventInstrumentLinking({
                    type: "apply_scoped_cart_missing",
                    couponCode,
                    restaurantId: isParentLevelCoupon ? undefined : String(restaurantId),
                    isParentLevelCoupon: String(isParentLevelCoupon),
                });
            }
        },
        [isMountedRef, setCartState, cartState?.localCart],
    );

    const clearErrorMessage = useCallback(() => {
        setErrorMessage("");
    }, []);

    const resetCouponListingPage = useCallback(() => {
        setApplyingCoupon(false);
        clearErrorMessage();
        setSuggestedCoupons([]);
        setCoupons(null);
        setFetching(false);
        setNextBestCoupon(null);
        setApplyCouponClashPopup(undefined);
        hasApplyCouponInitiated.current = false;
        hasInitiallyFetched.current = false;
    }, [clearErrorMessage]);

    const apiFailure = useCallback(
        (err: unknown, isCouponListingFlow?: boolean) => {
            recordCustomTrackingNREvent({
                action: CUSTOM_TRACKING_EVENTS.COUPON_FLOW_FAILURE,
                errorStack: err,
                timestamp: Date.now(),
                isCouponListingFlow,
                sid: GlobalHeaderState.getHeader(SwgyHeaderKeysList.sid),
            });
            apiCallRef.current = false;

            if (isMountedRef.current) {
                captureError(err);
                setUpdateCouponState(false);
                setShowCouponModal(false);
                setLastAppliedCouponRestaurantId(undefined);
                clearLastAppliedCouponMatch();
                setApplyingCoupon(false);
                if (isCouponListingFlow) {
                    setErrorMessage(ERROR_TEXT.DEFAULT);
                }
            }
        },
        [isMountedRef, clearLastAppliedCouponMatch],
    );

    const findNextBestCoupon = useCallback(
        (couponCode: string, isPaymentCouponListingFlow?: boolean): INextBestCoupon | null => {
            let couponToSuggest: CouponInfo | undefined;
            let type: COUPON_GROUP_TYPES | null = null;
            const alreadySuggested = suggestedCoupons.find((each: string) => each.includes(couponCode));
            if (!alreadySuggested && nextBestCoupon) {
                return nextBestCoupon;
            }
            const bestCoupon = coupons?.find((coupon) => isBestCouponGroup(coupon.type));
            const greatDealCoupon = coupons?.find((coupon) => isGreatDealCouponGroup(coupon.type));
            const recommendedCoupon = coupons?.find((coupon) => isRecommendedCouponGroup(coupon.type));
            // payment coupon listing only suggests from the recommended group
            const couponGroupToSuggest = isPaymentCouponListingFlow ? recommendedCoupon : bestCoupon || greatDealCoupon;
            if (couponGroupToSuggest) {
                const coupon = couponGroupToSuggest.coupons?.find((coupon: CouponInfo) => {
                    const id = couponGroupToSuggest.type + "_" + coupon.title;
                    return !suggestedCoupons.includes(id);
                });
                if (coupon) {
                    const couponId = couponGroupToSuggest.type + "_" + coupon.title;
                    couponToSuggest = coupon;
                    type = couponGroupToSuggest.type;
                    setSuggestedCoupons((prev) => [...prev, couponId]);
                }
            }
            return type && couponToSuggest ? { type, coupon: couponToSuggest } : null;
        },
        [nextBestCoupon, coupons, suggestedCoupons],
    );

    const showApplyCouponClashPopup = useCallback(
        (couponError: CouponMessageCard, applyFallbackHandler: () => void, restaurantId?: string | number) => {
            setApplyCouponClashPopup({
                enabled: enableApplyCouponClashPopup(couponError),
                title: couponError.title,
                subtitle: couponError.description,
                secondaryCta: {
                    text: TEXTS.CANCEL,
                    onClick: () => {
                        mroAnalytics.logClickMROCouponClashPopup(String(restaurantId), TEXTS.CANCEL);
                        setApplyCouponClashPopup(undefined);
                    },
                },
                primaryCta: {
                    text: couponError.cta?.text,
                    onClick: () => {
                        mroAnalytics.logClickMROCouponClashPopup(String(restaurantId), couponError.cta?.text || "");
                        setApplyCouponClashPopup(undefined);
                        applyFallbackHandler();
                    },
                },
                impressionEvent: () => {
                    mroAnalytics.logImpressionMROCouponClashPopup(String(restaurantId));
                },
            });
        },
        [enableApplyCouponClashPopup, mroAnalytics],
    );

    const syncApplyCouponCart = useCallback(
        ({
            couponCode,
            isCouponListingFlow,
            restaurantId,
            isUserConsentProvidedForMROSwitch = false,
            isPaymentCouponListingFlow = false,
            couponListingSection,
            couponListingTab,
        }: SyncApplyCouponCartParams) => {
            if (!isMountedRef.current || updateCouponState || apiCallRef.current) {
                return;
            }

            // The caller decides the restaurant id: a payment coupon is applied on the parent cart, so it comes without
            // one; a restaurant coupon (tapped or typed) carries the restaurant whose child cart it applies on.
            const isParentPaymentCoupon = isPaymentCouponListingFlow && isEmpty(restaurantId);

            if (isEmpty(couponCode) || (isEmpty(restaurantId) && !isPaymentCouponListingFlow)) {
                apiFailure(new Error("MRO Coupon code and restaurant id are required"));
                return;
            }

            setCouponSavingsPopupAnalytics((previous) =>
                buildNextCouponSavingsPopupAnalyticsPayload(previous, {
                    couponCode,
                    isCouponListingFlow,
                    isPaymentCouponListingFlow,
                    isUserConsentProvidedForMROSwitch,
                    couponListingSection,
                    couponListingTab,
                }),
            );

            apiCallRef.current = true;
            setApplyingCoupon(true);
            setUpdateCouponState(true);
            setApplyCouponClashPopup(undefined);
            if (!isCouponListingFlow) {
                ignoreListingPayloadSnapshotRef.current = true;
                listingPayloadCouponCodeRef.current = undefined;
            } else {
                ignoreListingPayloadSnapshotRef.current = false;
            }
            pushLastAppliedCouponMatch({ couponCode, restaurantId });
            setLastAppliedCouponRestaurantId(restaurantId);

            applyCouponPublic<MROReviewedCart>(apiHost, couponCode, {
                restaurantId,
                isUserConsentProvidedForMROSwitch,
                cartRxIdRenderOrder,
            })
                .then((cartResponse: MROReviewedCart) => {
                    return apiSuccess(cartResponse, restaurantId, couponCode);
                })
                .then((couponError?: CouponMessageCard) => {
                    if (isMountedRef.current) {
                        hasApplyCouponInitiated.current = true;
                        if (isCouponListingFlow) {
                            if (!couponError) {
                                setShowCouponModal(true);
                                setUpdateCouponState(false);
                                resetCouponListingPage();
                                if (isParentPaymentCoupon) {
                                    setTurboUpiMethods(null);
                                }
                                ignoreListingPayloadSnapshotRef.current = false;
                                listingPayloadCouponCodeRef.current = couponCode;
                                pushLastAppliedCouponMatch({ couponCode, restaurantId });
                                setCheckoutState({
                                    type: CheckoutActionTypes.SHOW_MRO_FOOD_CART,
                                    payload: {
                                        skipCartReload: true,
                                        // Carries the applied code to the cart so the coupon modal can match its success card.
                                        appliedCouponCode: couponCode,
                                    },
                                });
                            } else {
                                if (enableApplyCouponClashPopup(couponError)) {
                                    setApplyingCoupon(false);
                                    setUpdateCouponState(false);
                                    const applyFallbackHandler = () => {
                                        syncApplyCouponCart({
                                            couponCode,
                                            restaurantId,
                                            isCouponListingFlow,
                                            isUserConsentProvidedForMROSwitch: true,
                                        });
                                    };
                                    showApplyCouponClashPopup(couponError, applyFallbackHandler, restaurantId);
                                    return;
                                }
                                setLastAppliedCouponRestaurantId(undefined);
                                clearLastAppliedCouponMatch();
                                const nextBest = findNextBestCoupon(couponCode, isPaymentCouponListingFlow);
                                const errorMessage = getCouponSuggestionErrorCard(couponError, nextBest);
                                setErrorMessage(errorMessage);
                                setNextBestCoupon(nextBest);
                                setApplyingCoupon(false);
                                setUpdateCouponState(false);
                            }
                        } else if (couponError && enableApplyCouponClashPopup(couponError)) {
                            // Cart-page direct apply can hit the same MRO coupon clash
                            // as listing; reuse the clash popup + consent re-apply path.
                            setApplyingCoupon(false);
                            setUpdateCouponState(false);
                            const applyFallbackHandler = () => {
                                syncApplyCouponCart({
                                    couponCode,
                                    restaurantId,
                                    isUserConsentProvidedForMROSwitch: true,
                                });
                            };
                            showApplyCouponClashPopup(couponError, applyFallbackHandler, restaurantId);
                        } else {
                            setShowCouponModal(true);
                            setApplyingCoupon(false);
                            setUpdateCouponState(false);
                            if (isParentPaymentCoupon && !couponError) {
                                setTurboUpiMethods(null);
                            }
                        }
                    }
                })
                .catch(apiFailure);
        },
        [
            isMountedRef,
            updateCouponState,
            apiHost,
            apiFailure,
            apiSuccess,
            resetCouponListingPage,
            setCheckoutState,
            enableApplyCouponClashPopup,
            findNextBestCoupon,
            showApplyCouponClashPopup,
            cartRxIdRenderOrder,
            setTurboUpiMethods,
            pushLastAppliedCouponMatch,
            clearLastAppliedCouponMatch,
        ],
    );

    const showPendingDiscountingComms = useCallback(
        (restaurantId?: string | number) => {
            const toastMessage = getMROPendingDiscountingToastMessage(cartResponse as MROReviewedCart, restaurantId);
            if (isEmpty(toastMessage)) {
                return;
            }
            registerCrouton({
                content: {
                    title: toastMessage,
                    durationOfCrouton: DISCOUNTING_TOAST_DURATION,
                    impressionEvent: () => {
                        impressionCartToast(
                            JSON.stringify({ msg: toastMessage }),
                            `${cartState?.reviewedCart?.data?.cartId}`,
                            impressionEvent,
                        );
                    },
                },
                id: CroutonIds.DISCOUNTING_TOAST,
                priority: CroutonPriority.PRIORITY_ORDER_THREE,
            });
        },
        [cartResponse, cartState?.reviewedCart?.data?.cartId, impressionEvent, registerCrouton],
    );

    const toggleCouponModal = useCallback(() => {
        // Shown once: open after apply success, close clears the child-cart pointer
        // so a later cart refresh cannot reuse a stale coupon_success_card.
        setShowCouponModal((wasOpen) => {
            if (wasOpen) {
                setLastAppliedCouponRestaurantId(undefined);
                setCouponSavingsPopupAnalytics(undefined);
                clearLastAppliedCouponMatch();
            }
            return !wasOpen;
        });
    }, [clearLastAppliedCouponMatch]);

    const togglingDelightPopup = useCallback(() => {
        setShowDelightPopup((showDelightPopup) => !showDelightPopup);
    }, []);

    const extractCouponCardsFromResponse = useCallback((response: ICouponsAPIResponse) => {
        const filterCouponCardsFromResponse = (response?.success?.cards as unknown as ICouponCards[])?.filter(
            (each: ICouponCards) => each?.card?.card?.["@type"] === CouponListingPLWidgetTypes.COUPON_CARD,
        ) as ICouponCards[];
        const couponGroupArr = filterCouponCardsFromResponse?.map((each: ICouponCards) => each?.card?.card);
        couponGroupArr && setCoupons(couponGroupArr);
    }, []);

    const extractPLWidgetsFromResponse = useCallback(
        (response: ICouponsAPIResponse, subpage?: CouponPageType) => {
            extractCouponCardsFromResponse(response);
            // only the tabbed (new POR) listing buckets cards by sub_page; BAU keeps it empty
            setCardsState({ cards: response.success?.cards || [], subpage: isNewPORXP ? subpage : undefined });
        },
        [extractCouponCardsFromResponse, isNewPORXP],
    );

    const fetchCoupons = useCallback(
        ({ restaurantId, cartValue, couponCode, subpage, childCartCount }: IFetchCouponsParams) => {
            // The tabbed listing validates before calling this; the BAU listing relies on master's guard.
            if (!isNewPORXP && (isEmpty(restaurantId) || cartValue === undefined)) {
                return;
            }

            setFetching(true);
            hasInitiallyFetched.current = true;
            // The tabbed listing refetches on every tab, and responses can arrive out of order.
            // Only the response of the latest fetch may set the cards and stop the loader.
            const requestId = ++fetchCouponsRequestIdRef.current;
            const isLatestRequest = () => requestId === fetchCouponsRequestIdRef.current;

            fetchCouponsPublic({
                apiHost,
                cartValue: String(cartValue),
                restaurantId: String(restaurantId ?? ""),
                couponCode,
                subpage,
                isNewPORFlow: isNewPORXP,
                childCartCount,
            })
                .then((response: ICouponsAPIResponse) => {
                    if (!isLatestRequest()) return;
                    setFetching(false);
                    extractPLWidgetsFromResponse(response, subpage);
                })
                .catch(() => isLatestRequest() && setFetching(false));
        },
        [apiHost, extractPLWidgetsFromResponse, isNewPORXP],
    );

    const handleCouponListingPageCouponRemove = useCallback(
        async ({ subpage, couponCode, restaurantId }: CouponListingCouponRemovalPayload) => {
            if (updateCouponState || apiCallRef.current) {
                return;
            }

            const isPaymentCouponRemove = subpage === CouponPageType.PAYMENT_COUPON_LISTING;
            if (isEmpty(couponCode) || (isEmpty(restaurantId) && !isPaymentCouponRemove)) {
                apiFailure(new Error("MRO Coupon code and restaurant id are required"));
                return;
            }

            apiCallRef.current = true;
            setRemovingCoupon(true);
            setUpdateCouponState(true);
            setFetching(true);
            setApplyCouponClashPopup(undefined);
            ignoreListingPayloadSnapshotRef.current = true;
            listingPayloadCouponCodeRef.current = undefined;
            pushLastAppliedCouponMatch({ couponCode, restaurantId });
            try {
                const response = await removeCouponPublic<MROReviewedCart>(
                    apiHost,
                    couponCode,
                    restaurantId,
                    cartRxIdRenderOrder,
                );
                // No applied-code check for a removal: the removed code is not the one left applied.
                apiSuccess(response, restaurantId);
                setUpdateCouponState(false);
                if (isPaymentCouponRemove) {
                    setTurboUpiMethods(null);
                }
                if (!isEmpty(response)) {
                    // Without the new POR XP the refetch is exactly master's: parent total, same sub_page as the page.
                    const refetchTarget =
                        isNewPORXP && subpage
                            ? getMROCouponListingFetchTarget(response, subpage, restaurantId)
                            : {
                                  cartTotal: response?.data?.cart_total_shown_to_coupon || 0,
                                  restaurantId: String(restaurantId ?? ""),
                                  childCartCount: getMROChildCarts(response).length,
                              };
                    if (!isEmpty(refetchTarget.restaurantId) || isPaymentCouponRemove) {
                        hasInitiallyFetched.current = true;
                        const couponsResponse = await fetchCouponsPublic({
                            apiHost,
                            cartValue: String(refetchTarget.cartTotal),
                            restaurantId: refetchTarget.restaurantId,
                            subpage,
                            isNewPORFlow: isNewPORXP,
                            childCartCount: refetchTarget.childCartCount,
                        });

                        extractPLWidgetsFromResponse(couponsResponse, subpage);
                    }
                }
                setFetching(false);
                setRemovingCoupon(false);
            } catch (err) {
                setFetching(false);
                setRemovingCoupon(false);
                apiFailure(err, true);
            }
        },
        [
            apiFailure,
            apiHost,
            isNewPORXP,
            apiSuccess,
            extractPLWidgetsFromResponse,
            updateCouponState,
            cartRxIdRenderOrder,
            setTurboUpiMethods,
            pushLastAppliedCouponMatch,
        ],
    );

    return {
        fetchCoupons,
        syncApplyCouponCart,
        showCouponModal,
        toggleCouponModal,
        updateCouponState,
        coupons,
        isFetching,
        isApplyingCoupon,
        isRemovingCoupon,
        errorMessage,
        clearErrorMessage,
        nextBestCoupon,
        resetCouponListingPage,
        togglingDelightPopup,
        showDelightPopup,
        handleCouponListingPageCouponRemove,
        tncCoupon,
        setTncCoupon,
        showPendingDiscountingComms,
        cards: cardsState.cards,
        cardsSubpage: cardsState.subpage,
        // Indicates whether coupon fetch API has been called at least once.
        // Used to prevent showing "no coupons available" UI before initial fetch completes as well as show no coupons UI after initial fetch completes and data received is empty.
        hasInitiallyFetched: hasInitiallyFetched.current,
        hasApplyCouponInitiated: hasApplyCouponInitiated.current,
        lastAppliedCouponRestaurantId,
        couponSavingsPopupAnalytics,
        lastAppliedCouponCode,
        applyCouponClashPopup,
    };
};

export default useMROFoodCartApplyCoupon;
