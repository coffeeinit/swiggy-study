import styled from "styled-components";
import { Button } from "@swiggy-private/dls-web-core/dist/components/Button";
import { IColors, ITheme } from "@swiggy-private/dls-web-common/dist/components/types.internal";
import { isEmpty } from "@swiggy-private/js-utils";

interface ISurfaceTheme {
    colors: ITheme["colors"];
    colorMode: ITheme["colorMode"];
}

/** Falls back to the grayBackground ternary when no token is provided. */
const surfaceColor = (
    theme: ISurfaceTheme,
    grayBackground?: boolean,
    token: keyof IColors = "background_Primary",
): string => {
    if (!isEmpty(token)) {
        return theme.colors[theme.colorMode][token];
    }
    return grayBackground
        ? theme.colors[theme.colorMode].background_Secondary
        : theme.colors[theme.colorMode].background_Primary;
};

export const Container = styled.div<{ grayBackground?: boolean; backgroundColorToken?: keyof IColors }>(
    ({ theme, grayBackground, backgroundColorToken }) => ({
        display: "flex",
        width: "100%",
        height: "100%",
        background: surfaceColor(theme, grayBackground, backgroundColorToken),
    }),
);

export const ContainerButton = styled(Button)<{
    grayBackground?: boolean;
    marginTop?: number;
    backgroundColorToken?: keyof IColors;
}>(({ theme, grayBackground, marginTop, backgroundColorToken }) => ({
    borderRadius: 0,
    border: "none",
    outline: "none",
    textAlign: "left",
    WebkitAppearance: "none",
    margin: 0,
    padding: theme.spacing.medium,
    height: "100%",
    minWidth: theme.spacing.large,
    background: surfaceColor(theme, grayBackground, backgroundColorToken),
    marginTop: marginTop !== undefined ? `${marginTop}px` : theme.spacing.xxxSmall,
}));

export const ContainerContent = styled.div<{ grayBackground?: boolean; backgroundColorToken?: keyof IColors }>(
    ({ theme, grayBackground, backgroundColorToken }) => ({
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        flex: 1,
        background: surfaceColor(theme, grayBackground, backgroundColorToken),
    }),
);
