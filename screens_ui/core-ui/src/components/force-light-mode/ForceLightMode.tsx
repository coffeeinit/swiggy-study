import React, { memo, ReactElement } from "react";
import { ThemeProvider } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider";
import { useTheme } from "@swiggy-private/dls-web-theme/dist/components/ThemeProvider/use-theme";

export interface ForceLightModeProps {
    children: React.ReactNode;
}

/**
 * Renders children with the DLS theme pinned to the light color mode.
 *
 * Some cart/footer widgets are styled for a light surface even when the page
 * theme resolves to dark (e.g. dineout cream surfaces), so they wrap their
 * content in a nested ThemeProvider with `colorMode="light"`.
 */
const ForceLightMode = memo(function ForceLightMode({ children }: ForceLightModeProps): ReactElement {
    const theme = useTheme();

    return (
        <ThemeProvider
            colorMode="light"
            theme={theme}
            design_language={theme.designLanguage}
            useSquircle={theme.useSquircle}
        >
            {children}
        </ThemeProvider>
    );
});

export default memo(ForceLightMode);
