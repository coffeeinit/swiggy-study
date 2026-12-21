import styled from "styled-components";
import { ITheme } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export const TitleIconWrapper = styled.div<{ theme: ITheme }>(({ theme }) => ({
    marginLeft: `calc(-1 * ${theme.spacing.medium})`,
}));
