import React, { memo, ReactElement, ReactNode } from "react";
import { ThemeProvider } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";
import { ToingTheme } from "@swiggy-private/dls-web-common/dist/components/themes/Toing";
import { DesignLanguage } from "@swiggy-private/dls-web-common/dist/components/types";

export interface ToingThemeScopeProps {
    /** When false, children render without an extra ThemeProvider. */
    enabled: boolean;
    children: ReactNode;
    /** Pins Toing scope color mode; when omitted, inherits the parent theme color mode. */
    colorMode?: "light" | "dark";
}

/**
 * Applies the Toing DLS theme to descendants (e.g. positive pay / add buttons).
 * Replaces per-button `designLanguage` props removed in newer DLS releases.
 */
function ToingThemeScope({
    enabled,
    children,
    colorMode,
}: ToingThemeScopeProps): ReactElement {
    const parentTheme = useTheme();

    if (!enabled) {
        return <>{children}</>;
    }

    return (
        <ThemeProvider
            theme={ToingTheme}
            colorMode={colorMode ?? parentTheme.colorMode}
            design_language={DesignLanguage.TOING}
            useSquircle={parentTheme.useSquircle}
        >
            {children}
        </ThemeProvider>
    );
}

export default memo(ToingThemeScope);