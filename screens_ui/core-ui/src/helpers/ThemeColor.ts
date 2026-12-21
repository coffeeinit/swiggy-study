import { ITheme } from "@swiggy-private/dls-web-common/dist/components/types";
import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import { isCurrentSystemThemeDark } from "./SystemTheme";

/**
 * Resolves a backend-provided color value against the active DLS theme.
 * In dark mode, if the value is a DLS token name (e.g. "background_Primary"),
 * the token's dark-mode shade is returned; otherwise the raw value
 * (hex/rgba) is passed through unchanged. In light mode the raw value is
 * always returned.
 */
export const getThemeAwareColor = (theme: ITheme, color?: string): string | undefined => {
    if (!color) {
        return undefined;
    }
    if (isCurrentSystemThemeDark() && color in (theme.colors[theme.colorMode] as IColors)) {
        return theme.colors[theme.colorMode][color as keyof IColors];
    }
    return color;
};
