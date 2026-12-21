export const PaymentOfferLinkingNRTypes = {
    AMAZON_PAY_LINK_FAILED: "amazon_pay_link_failed",
    CARD_BIN_LOOKUP_FAILED: "card_bin_lookup_failed",
    CARD_SAVE_FAILED: "card_save_failed",
    COMPUTED_LINKING_INFO: "computed_linking_info",
    ERROR_CLIENT_INSTRUMENT_ELIGIBILITY: "error_client_instrument_eligibility",
    ERROR_FETCHING_ANDROID_UPI_APPS: "error_fetching_android_upi_apps",
    ERROR_FETCHING_INSTRUMENT_LISTS: "error_fetching_instrument_lists",
    ERROR_LINKING_AMAZON_PAY_BACKEND: "error_linking_amazon_pay_backend",
    ERROR_LINKING_AMAZON_PAY_NATIVE: "error_linking_amazon_pay_native",
    ERROR_VALIDATING_UPI_APP_AVAILABILITY: "error_validating_upi_app_availability",
    INCOMPLETE_LINK_AND_APPLY_COUPON: "incomplete_link_and_apply_coupon",
    LINKING_COMPLETE: "linking_complete",
    LINKING_FAILED: "linking_failed",
    LINKING_RENDER_ERROR: "linking_render_error",
    LINKING_REQUEST_EMPTY: "linking_request_empty",
    LINKING_RETRY: "linking_retry",
    LINKING_SESSION_COMPLETE: "linking_session_complete",
    OTP_SEND_FAILED: "otp_send_failed",
    OTP_VERIFY_FAILED: "otp_verify_failed",
    STALE_SESSION: "stale_session",
    UNKNOWN_PAYMENT_CODE_ON_EVALUATION: "unknown_payment_code_on_evaluation",
} as const;

export const PaymentOfferLinkingNRStages = {
    BACKEND_NOT_LINKED: "backend_not_linked",
    SDK_NOT_GRANTED: "sdk_not_granted",
    SDK_UNAVAILABLE: "sdk_unavailable",
} as const;