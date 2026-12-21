import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

export const StripContainer = styled.div<{ $backgroundColor?: string }>(({ theme, $backgroundColor }) => ({
    boxSizing: "border-box",
    width: `calc(100% - (${theme.spacing.xxxSmall} * 2))`,
    margin: `${theme.spacing.xxxSmall} auto`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: `${theme.spacing.xSmall} ${theme.spacing.medium}`,
    background: $backgroundColor,
}));

export const StripText = styled(Text)`
    text-align: center;
`;
