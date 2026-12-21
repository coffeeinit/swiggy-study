import styled from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

export const HeaderContainer = styled.div(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    paddingBottom: theme.spacing.xxSmall,
}));

export const HeaderIcon = styled.span(({ theme }) => ({
    display: "inline-flex",
    alignSelf: "center",
    marginRight: theme.spacing.xxSmall,
}));

export const HeaderTitle = styled(Text)({
    display: "inline",
});
