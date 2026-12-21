import styled from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

export const HalfCardContent = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    padding: `${theme.spacing.xLarge} ${theme.spacing.medium} calc(var(--sab, 0px) + ${theme.spacing.medium})`,
}));

export const HalfCardTitle = styled(Text)(({ theme }) => ({
    marginBottom: theme.spacing.xLarge,
}));

export const TextFieldContainer = styled.div(({ theme }) => ({
    marginBottom: theme.spacing.xLarge,
}));

export const VerifyingContainer = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: `${theme.spacing.xxLarge} ${theme.spacing.medium} calc(var(--sab, 0px) + ${theme.spacing.xxLarge})`,
}));

export const VerifyingText = styled(Text)(({ theme }) => ({
    textAlign: "center",
    marginTop: theme.spacing.xLarge,
}));
