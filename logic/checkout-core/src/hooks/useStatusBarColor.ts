import { useEffect } from "react";
import { useTheme } from "styled-components";
import { ITheme } from "@swiggy-private/dls-web-common/dist/components/types";
import { getBridgeSdk } from "@checkout-core/utils";
import { STATUS_BAR_STYLE_DARK, STATUS_BAR_STYLE_LIGHT } from "@checkout-core/constants/StatusBar";

/**
 * Colors the native status/bottom bars to match the current DLS color mode.
 * The Dineout themes have no white/black token pair, so the mode branch maps the
 * app theme onto the native-bridge payload contract rather than picking a UI color.
 * Callers pass their "content loaded" flag: the theme colorMode resolves after
 * first paint, so firing earlier can read a stale colorMode.
 */
const applyThemeStatusBarColor = (isDark: boolean): void => {
    getBridgeSdk()
        .changeStatusBarColor({
            style: isDark ? STATUS_BAR_STYLE_DARK : STATUS_BAR_STYLE_LIGHT,
            statusBarMode: isDark ? "lightContent" : "default",
            bottomBarMode: isDark ? "lightContent" : "default",
        })
        .catch(() => void 0);
};

export const useStatusBarColor = (enabled = true): void => {
    const theme = useTheme() as ITheme;
    const colorMode = theme.colorMode;

    useEffect(() => {
        if (!enabled) {
            return;
        }
        applyThemeStatusBarColor(colorMode === "dark");
    }, [enabled, colorMode]);
};
