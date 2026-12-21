export const ERROR_IMAGE_ID = "empty_500_3x_au34cg";
export const ERROR_IMAGE_ID_UX4 = "4_0_Assets/ux4_empty_cart_500";
/** Replaces `ERROR_IMAGE_ID_UX4` in {@link GenericError} when `isDineoutCheckoutFlow()` and no `imageId` prop. */
export const DINEOUT_ERROR_IMAGE_ID =
    "portal/static-assets/images/error_image.svg?dark=portal/static-assets/images/error_image_dark.svg";

/** Layout frame for that Dineout-only default; other GenericError images are unchanged. */
export const DINEOUT_DEFAULT_ERROR_IMAGE_MAX_DIMENSIONS = {
    WIDTH: 500,
    HEIGHT: 280,
} as const;
export const TOING_ERROR_IMAGE_ID = "Toing/Error%20States/Internal%20Server%20Error.png";

export const DEFAULT_ERROR_MESSAGE = "Sorry! This should not have happened. Please retry.";
export const DEFAULT_ERROR_TITLE = "Uh-oh!";
export const RETRY = "Retry";
export const TRY_AGAIN = "Try Again";

export const DATA_TEST_ID = {
    ERROR_TITLE: "error-title",
    ERROR_PRIMARY_ACTION: "error-primary-action",
    ERROR_SECONDARY_ACTION: "error-secondary-action",
    ERROR_BACK_BUTTON: "error-back-button",
};
