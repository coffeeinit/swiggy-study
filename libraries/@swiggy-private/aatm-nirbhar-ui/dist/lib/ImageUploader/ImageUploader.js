"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var react_1 = __importStar(require("react"));
var native_bridge_1 = require("@swiggy-private/native-bridge");
var styled_1 = require("./styled");
var helpers_1 = require("./helpers");
var constants_1 = require("./constants");
var js_utils_1 = require("@swiggy-private/js-utils");
var MIN_VERSION_CODE = 1645;
var ImageUploader = function (_a) {
    var buttonDetails = _a.buttonDetails, buttonText = _a.buttonText, sdk = _a.sdk, isPlatformIos = _a.isPlatformIos, awsFields = _a.awsFields, _b = _a.supportedImageTypes, supportedImageTypes = _b === void 0 ? ["image/png", "image/jpeg", "image/avif"] : _b, _c = _a.maxFileSizeInMB, maxFileSizeInMB = _c === void 0 ? 15 : _c, onUploadSuccess = _a.onUploadSuccess, onUploadError = _a.onUploadError, _d = _a.onUploadStart, onUploadStart = _d === void 0 ? function () { } : _d, presignedUrl = _a.presignedUrl, sendErrorToNewRelic = _a.sendErrorToNewRelic, _e = _a.supportedModes, supportedModes = _e === void 0 ? [native_bridge_1.MediaUploadSourceType.camera, native_bridge_1.MediaUploadSourceType.gallery] : _e, _f = _a.maxWidth, maxWidth = _f === void 0 ? 1024 : _f, _g = _a.isPlatformAndroid, isPlatformAndroid = _g === void 0 ? false : _g, swiggyHeaders = _a.swiggyHeaders, _h = _a.skipNativeHalfCard, skipNativeHalfCard = _h === void 0 ? false : _h;
    var _j = (0, react_1.useState)(null), uploadedFile = _j[0], setUploadedFile = _j[1];
    var fileInputRef = (0, react_1.useRef)(null);
    var onUploadErrorHandler = (0, react_1.useCallback)(function (error) {
        sendErrorToNewRelic(error, {
            errorSource: "ImageUploader.onUploadErrorHandler",
            error: error,
        });
        onUploadError({
            type: constants_1.ERROR_TYPES.FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL.type,
            message: constants_1.ERROR_TYPES.FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL.message,
        });
    }, [onUploadError, sendErrorToNewRelic]);
    var doUploadImage = (0, react_1.useCallback)(function (file) { return __awaiter(void 0, void 0, void 0, function () {
        var status_1, _error_1, errorMessage, errorName;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, (0, helpers_1.uploadImageToPresignedUrl)(file, presignedUrl, awsFields)];
                case 1:
                    status_1 = _a.sent();
                    if (status_1 < 400) {
                        onUploadSuccess(file.name);
                        return [2 /*return*/];
                    }
                    else {
                        onUploadErrorHandler(constants_1.ERROR_TYPES.FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL.message);
                        return [2 /*return*/];
                    }
                    return [3 /*break*/, 3];
                case 2:
                    _error_1 = _a.sent();
                    errorMessage = _error_1 instanceof Error ? _error_1.message : "object";
                    errorName = _error_1 instanceof Error ? _error_1.name : "object";
                    onUploadErrorHandler(JSON.stringify(__assign(__assign({}, _error_1), { errorMessage: errorMessage, errorName: errorName, errorSource: "ImageUploader.doUploadImage" }), null, 2));
                    return [2 /*return*/];
                case 3: return [2 /*return*/];
            }
        });
    }); }, [presignedUrl, awsFields, onUploadSuccess, onUploadErrorHandler]);
    var compressAndUploadImage = (0, react_1.useCallback)(function (newFile) { return __awaiter(void 0, void 0, void 0, function () {
        var compressedFile, _error_2, errorMessage, errorName;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    onUploadStart();
                    if (!supportedImageTypes.includes(newFile.type)) {
                        onUploadError({
                            type: constants_1.ERROR_TYPES.INVALID_FILE_TYPE.type,
                            message: constants_1.ERROR_TYPES.INVALID_FILE_TYPE.message,
                        });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, (0, helpers_1.compressImage)(newFile, maxWidth)];
                case 1:
                    compressedFile = _a.sent();
                    if (compressedFile.size > maxFileSizeInMB * 1024 * 1024) {
                        onUploadError({
                            type: constants_1.ERROR_TYPES.FILE_SIZE_TOO_LARGE.type,
                            message: constants_1.ERROR_TYPES.FILE_SIZE_TOO_LARGE.message,
                        });
                        return [2 /*return*/];
                    }
                    setUploadedFile(compressedFile);
                    return [4 /*yield*/, doUploadImage(compressedFile)];
                case 2:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 3:
                    _error_2 = _a.sent();
                    errorMessage = _error_2 instanceof Error ? _error_2.message : String(_error_2);
                    errorName = _error_2 instanceof Error ? _error_2.name : "object";
                    onUploadErrorHandler(JSON.stringify(__assign(__assign({}, _error_2), { errorMessage: errorMessage, errorName: errorName, errorSource: "ImageUploader.compressAndUploadImage" }), null, 2));
                    return [2 /*return*/];
                case 4: return [2 /*return*/];
            }
        });
    }); }, [
        onUploadStart,
        supportedImageTypes,
        maxFileSizeInMB,
        doUploadImage,
        onUploadError,
        onUploadErrorHandler,
        maxWidth,
    ]);
    var onFileChange = (0, react_1.useCallback)(function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var newFile, _error_3, errorMessage, errorName;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, 3, 4]);
                    newFile = (_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0];
                    if (!newFile || Number(newFile.size) === 0) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, compressAndUploadImage(newFile)];
                case 1:
                    _b.sent();
                    return [3 /*break*/, 4];
                case 2:
                    _error_3 = _b.sent();
                    errorMessage = _error_3 instanceof Error ? _error_3.message : "object";
                    errorName = _error_3 instanceof Error ? _error_3.name : "object";
                    onUploadErrorHandler(JSON.stringify(__assign(__assign({}, _error_3), { errorMessage: errorMessage, errorName: errorName, errorSource: "ImageUploader.onFileChange" }), null, 2));
                    return [3 /*break*/, 4];
                case 3:
                    if (fileInputRef.current !== null) {
                        event.target.value = "";
                        fileInputRef.current.value = "";
                    }
                    return [7 /*endfinally*/];
                case 4: return [2 /*return*/];
            }
        });
    }); }, [compressAndUploadImage, onUploadErrorHandler]);
    var onButtonClick = (0, react_1.useCallback)(function () {
        var _a;
        if (isPlatformIos) {
            sdk.iosMediaUpload({
                sources: supportedModes,
                galleryMediaTypes: [native_bridge_1.MediaUploadMediaType.image],
                skipHalfCard: skipNativeHalfCard,
            }, 600000)
                .then(function (file) { return (0, helpers_1.handleMediaUpload)(onUploadErrorHandler, file); })
                .then(function (newFile) { return __awaiter(void 0, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!newFile) return [3 /*break*/, 2];
                            return [4 /*yield*/, compressAndUploadImage(newFile)];
                        case 1:
                            _a.sent();
                            _a.label = 2;
                        case 2: return [2 /*return*/];
                    }
                });
            }); })
                .catch(function (_error) {
                var errorMessage = _error instanceof Error ? _error.message : "object";
                var errorName = _error instanceof Error ? _error.name : "object";
                onUploadErrorHandler(JSON.stringify(__assign(__assign({}, _error), { errorMessage: errorMessage, errorName: errorName, errorSource: "ImageUploader.onButtonClick" }), null, 2));
            });
        }
        else if (isPlatformAndroid &&
            !(0, js_utils_1.isEmpty)(swiggyHeaders) &&
            Number(swiggyHeaders === null || swiggyHeaders === void 0 ? void 0 : swiggyHeaders["version-code"]) >= MIN_VERSION_CODE) {
            sdk.androidMediaUpload({
                galleryMediaTypes: [native_bridge_1.MediaUploadMediaType.image],
                sources: supportedModes,
                skipHalfCard: skipNativeHalfCard,
            }, 600000)
                .then(function () {
                var _a;
                (_a = fileInputRef.current) === null || _a === void 0 ? void 0 : _a.click();
            })
                .catch(function () { return void 0; });
        }
        else {
            /* This is a fallback for non-iOS platforms, as we can use HTML native file upload dialog box there */
            /* istanbul ignore next */
            (_a = fileInputRef.current) === null || _a === void 0 ? void 0 : _a.click();
        }
    }, [
        isPlatformIos,
        isPlatformAndroid,
        swiggyHeaders,
        sdk,
        supportedModes,
        skipNativeHalfCard,
        onUploadErrorHandler,
        compressAndUploadImage,
    ]);
    return (react_1.default.createElement(react_1.default.Fragment, null,
        react_1.default.createElement(styled_1.HiddenInput, { type: "file", accept: supportedImageTypes.join(","), onChange: onFileChange, ref: fileInputRef, capture: "user", tabIndex: -1 }),
        react_1.default.createElement("button", __assign({}, buttonDetails, { "data-testid": constants_1.DATA_TEST_IDS.IMAGE_UPLOADER_BUTTON, onClick: onButtonClick }), buttonText(uploadedFile))));
};
exports.default = react_1.default.memo(ImageUploader);
