import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import styled from "styled-components";

export const CancellationDisclaimerContainer = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    margin: `${theme.spacing.empty} ${theme.spacing.medium}`,
    marginTop: isCartV3 ? theme.spacing.medium : theme.spacing.small,
    padding: `${theme.spacing.small} ${theme.spacing.xSmall}`,
    paddingBottom: isCartV3 ? "0px" : "5px",
    ...(isCartV3 && {
        paddingTop: "0px",
    }),
}));

export const StyledText = styled(Text)(() => ({
    marginBottom: "1px",
}));
