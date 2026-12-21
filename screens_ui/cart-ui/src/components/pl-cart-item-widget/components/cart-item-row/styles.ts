import styled, { css, keyframes } from "styled-components";

import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { getCornerRadius } from "@swiggy-private/dls-web-common/dist/components/themes/CornerRadiusMapping/mapping";

export const ItemGroup = styled.div<{ $isFirstItemGroup?: boolean; $isLastItemGroup?: boolean }>(
    ({ theme, $isFirstItemGroup, $isLastItemGroup }) => ({
        padding: `${$isFirstItemGroup ? theme.spacing.medium : theme.spacing.small} ${theme.spacing.medium} ${
            $isLastItemGroup ? theme.spacing.small : theme.spacing.xxSmall
        }`,
    }),
);

export const Row = styled.div<{ $unavailable?: boolean; isFreebie?: boolean; $flushBottom?: boolean }>(
    ({ theme, $unavailable, isFreebie, $flushBottom }) => ({
        display: "flex",
        alignItems: "center",
        minHeight: "32px",
        marginBottom: isFreebie || $flushBottom ? 0 : theme.spacing.medium,
        opacity: $unavailable ? 0.6 : 1,
        "&:last-child": {
            marginBottom: 0,
        },
    }),
);

export const NameSlot = styled.div({
    display: "flex",
    flex: 1,
    overflow: "hidden",
    margin: "auto 0",
});

export const AddButtonSlot = styled.div(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginLeft: theme.spacing.large,
    marginRight: `calc(${theme.spacing.xxSmall} * -1)`,
    flexShrink: 0,
}));

const offerLimitShake = keyframes`
    0% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    50% { transform: translateX(5px); }
    75% { transform: translateX(-5px); }
    100% { transform: translateX(0); }
`;

export const OfferLimitText = styled(Text)<{ $shaking: boolean }>`
    margin-top: ${({ theme }) => theme.spacing.xxxSmall};
    text-align: center;
    ${({ $shaking }) =>
        $shaking &&
        css`
            animation: ${offerLimitShake} 0.3s ease-in-out;
        `}
`;

export const PriceSlot = styled.div<{ $freebie?: boolean }>(({ theme, $freebie }) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    justifyContent: "center",
    alignSelf: "center",
    flexShrink: 0,
    minWidth: "45px",
    textAlign: "right",
    ...($freebie ? { marginLeft: theme.spacing.small } : { minHeight: "32px", marginTop: theme.spacing.xxxSmall }),
}));

export const OOSRemoveButton = styled.button({
    textAlign: "right",
    minWidth: "45px",
    minHeight: "32px",
    padding: 0,
    border: "none",
    background: "none",
    cursor: "pointer",
    "&:disabled": {
        cursor: "default",
        opacity: 0.5,
    },
});

export const UnavailableText = styled(Text)(({ theme }) => ({
    border: `1px solid ${theme.colors[theme.colorMode].border_Subtle_Secondary}`,
    padding: "0 10px",
    borderRadius: getCornerRadius(theme, "xSmall"),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "64px",
    height: "28px",
}));

export const ItemGroupSeparator = styled.div<{ $inGroup?: boolean; isFreeBie?: boolean }>(
    ({ theme, $inGroup, isFreeBie }) => ({
        borderTop: `1px solid ${theme.colors[theme.colorMode].border_Subtle_Secondary}`,
        margin: $inGroup
            ? `${theme.spacing.xxSmall} ${theme.spacing.small} ${theme.spacing.small}`
            : `0 ${theme.spacing.small}`,
        ...(!$inGroup &&
            !isFreeBie && {
                marginTop: theme.spacing.xSmall,
            }),
    }),
);
