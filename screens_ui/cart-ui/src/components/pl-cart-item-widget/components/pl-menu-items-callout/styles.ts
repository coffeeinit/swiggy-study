import styled from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

export const OuterContainer = styled.div<{ $compact?: boolean }>`
    padding: ${({ theme, $compact }) => ($compact ? `0 ${theme.spacing.medium}` : theme.spacing.xSmall)};
`;

export const Banner = styled.div`
    padding: ${({ theme }) => theme.spacing.small};
    background-color: ${({ theme }) => theme.colors[theme.colorMode].background_Subtle};
    border-radius: ${({ theme }) => theme.cornerRadius.small} ${({ theme }) => theme.cornerRadius.small} 0 0;
`;

export const InlineText = styled(Text)`
    display: inline;
`;

export const MessageRow = styled.div`
    display: inline;
`;

export const TriggerText = styled(Text)`
    display: inline;
    margin-left: ${({ theme }) => theme.spacing.xxSmall};
    cursor: pointer;
`;

export const HalfCardContent = styled.div`
    padding: ${({ theme }) => theme.spacing.medium};
    padding-bottom: calc(var(--sab, 0px) + ${({ theme }) => theme.spacing.medium});
`;

export const HalfCardImage = styled.div<{ $imageUrl?: string }>`
    height: 160px;
    border-radius: ${({ theme }) => theme.cornerRadius.large};
    background-image: url(${({ $imageUrl }) => $imageUrl});
    background-size: cover;
    margin-bottom: ${({ theme }) => theme.spacing.large};
`;

export const HalfCardDescriptionList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.xSmall};
    margin-bottom: ${({ theme }) => theme.spacing.large};
`;

export const HalfCardDescriptionItem = styled.li`
    display: inline;
`;
