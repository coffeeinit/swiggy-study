"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isToingApp = exports.getDesignLanguage = exports.resolveTheme = exports.getThemeFromCookie = void 0;
var theme_map_1 = require("@swiggy-private/dls-web-common/dist/components/themes/precomputed/json/theme-map");
var types_internal_1 = require("@swiggy-private/dls-web-common/dist/components/types.internal");
var getThemeFromCookie = function () {
    if (typeof document === "undefined") {
        return "";
    }
    var cookies = document.cookie.split(";");
    var themeCookie = cookies.find(function (cookie) { return cookie.trim().startsWith("x-theme="); });
    return themeCookie ? themeCookie.split("=")[1].trim() : null;
};
exports.getThemeFromCookie = getThemeFromCookie;
var resolveTheme = function (headers) {
    var theme = (headers === null || headers === void 0 ? void 0 : headers["x-theme"]) || (0, exports.getThemeFromCookie)() || "base";
    if (theme === "snacc" || (headers === null || headers === void 0 ? void 0 : headers["x-channel"]) === "pop-shell-app") {
        return "base";
    }
    if (theme in theme_map_1.themeCssMap) {
        return theme;
    }
    return "base";
};
exports.resolveTheme = resolveTheme;
var getDesignLanguage = function (theme) {
    switch (theme) {
        case "toing":
            return types_internal_1.DesignLanguage.TOING;
        default:
            return types_internal_1.DesignLanguage.BASE;
    }
};
exports.getDesignLanguage = getDesignLanguage;
var isToingApp = function () {
    var theme = (0, exports.getThemeFromCookie)();
    return theme === "toing";
};
exports.isToingApp = isToingApp;
