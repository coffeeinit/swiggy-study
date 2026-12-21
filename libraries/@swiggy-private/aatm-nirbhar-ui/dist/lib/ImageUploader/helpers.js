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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageToPresignedUrl = exports.compressImage = exports.handleMediaUpload = void 0;
var compressorjs_1 = __importDefault(require("compressorjs"));
var js_utils_1 = require("@swiggy-private/js-utils");
var constants_1 = require("./constants");
var handleMediaUpload = function (onUploadErrorHandler, data) { return __awaiter(void 0, void 0, void 0, function () {
    var base64Url, response, blob, error_1, errorMessage, errorName;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!data || !data.media) {
                    onUploadErrorHandler(JSON.stringify({
                        errorMessage: "No media data received",
                        errorName: "No media data received",
                        errorSource: "ImageUploader.handleMediaUpload",
                    }, null, 2));
                    return [2 /*return*/, null];
                }
                _a.label = 1;
            case 1:
                _a.trys.push([1, 4, , 5]);
                base64Url = "data:image/png;base64,".concat(data.media);
                return [4 /*yield*/, fetch(base64Url)];
            case 2:
                response = _a.sent();
                return [4 /*yield*/, response.blob()];
            case 3:
                blob = _a.sent();
                return [2 /*return*/, new File([blob], "media.png", { type: "image/png" })];
            case 4:
                error_1 = _a.sent();
                errorMessage = error_1 instanceof Error ? error_1.message : "object";
                errorName = error_1 instanceof Error ? error_1.name : "object";
                onUploadErrorHandler(JSON.stringify(__assign(__assign({}, error_1), { errorMessage: errorMessage, errorName: errorName, errorSource: "ImageUploader.handleMediaUpload" }), null, 2));
                return [2 /*return*/, null];
            case 5: return [2 /*return*/];
        }
    });
}); };
exports.handleMediaUpload = handleMediaUpload;
var compressImage = function (file, maxWidth) {
    if (maxWidth === void 0) { maxWidth = 1024; }
    return __awaiter(void 0, void 0, void 0, function () {
        var timeoutId;
        return __generator(this, function (_a) {
            timeoutId = undefined;
            return [2 /*return*/, new Promise(function (resolve, reject) {
                    var compressor = new compressorjs_1.default(file, {
                        maxWidth: maxWidth,
                        convertSize: 1,
                        mimeType: "image/png",
                        success: function (result) {
                            clearTimeout(timeoutId);
                            return resolve(result);
                        },
                        error: function (_error) {
                            return reject(new Error(constants_1.ERROR_MESSAGES.FAILED_TO_COMPRESS_IMAGE));
                        },
                    });
                    timeoutId = window.setTimeout(function () {
                        compressor.abort();
                        return reject(new Error(constants_1.ERROR_MESSAGES.FAILED_TO_COMPRESS_IMAGE));
                    }, 10000);
                })];
        });
    });
};
exports.compressImage = compressImage;
var uploadImageToPresignedUrl = function (file, presignedUrl, awsFields) {
    if (awsFields === void 0) { awsFields = {}; }
    return __awaiter(void 0, void 0, void 0, function () {
        var timeoutId, formData_1, controller_1, response, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    timeoutId = undefined;
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    if (!file) {
                        throw new Error(constants_1.ERROR_MESSAGES.FILE_IS_REQUIRED);
                    }
                    if ((0, js_utils_1.isEmpty)(presignedUrl)) {
                        throw new Error(constants_1.ERROR_MESSAGES.PRESIGNED_URL_IS_REQUIRED);
                    }
                    formData_1 = new FormData();
                    formData_1.append("Content-Type", file.type || "image/jpeg");
                    Object.entries(awsFields).forEach(function (_a) {
                        var key = _a[0], value = _a[1];
                        if (!(0, js_utils_1.isEmpty)(value)) {
                            formData_1.append(key, value);
                        }
                    });
                    formData_1.append("file", file);
                    controller_1 = new AbortController();
                    timeoutId = window.setTimeout(function () {
                        controller_1.abort();
                        throw new Error(constants_1.ERROR_MESSAGES.TIMEOUT_ERROR);
                    }, 1000 * 60 * 2); // 2 minutes timeout
                    return [4 /*yield*/, fetch(presignedUrl, {
                            method: "POST",
                            body: formData_1,
                            credentials: "omit",
                            signal: controller_1.signal,
                        })];
                case 2:
                    response = _a.sent();
                    clearTimeout(timeoutId);
                    if (!response.ok) {
                        throw new Error(constants_1.ERROR_MESSAGES.FAILED_TO_UPLOAD_IMAGE_TO_PRESIGNED_URL);
                    }
                    return [2 /*return*/, response.status];
                case 3:
                    error_2 = _a.sent();
                    clearTimeout(timeoutId);
                    throw error_2;
                case 4: return [2 /*return*/];
            }
        });
    });
};
exports.uploadImageToPresignedUrl = uploadImageToPresignedUrl;
