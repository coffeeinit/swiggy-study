"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ERROR_MESSAGES = exports.DATA_TEST_IDS = exports.ERROR_TYPES = void 0;
exports.ERROR_TYPES = {
    FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL: {
        type: "failed_to_upload_image_to_presigned_url",
        message: "Failed to upload image to presigned url",
    },
    INVALID_FILE_TYPE: {
        type: "invalid_file_type",
        message: "Invalid file type",
    },
    FILE_SIZE_TOO_LARGE: {
        type: "file_size_too_large",
        message: "File size too large",
    },
};
exports.DATA_TEST_IDS = {
    IMAGE_UPLOADER_BUTTON: "image-uploader-button",
};
exports.ERROR_MESSAGES = {
    TIMEOUT_ERROR: "Timeout error",
    FILE_IS_REQUIRED: "File is required",
    PRESIGNED_URL_IS_REQUIRED: "Presigned url is required",
    AWS_FIELDS_ARE_REQUIRED: "Aws fields are required",
    FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL: "Failed to upload image to presigned url",
    INVALID_FILE_TYPE: "Invalid file type",
    FILE_SIZE_TOO_LARGE: "File size too large",
    FAILED_TO_COMPRESS_IMAGE: "Failed to compress image",
};
