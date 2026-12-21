import styled, { CSSObject } from "styled-components";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

interface CommonStyle {
    isBlackPlan: boolean;
}

// matches cart-ui FoodItem.scss .priceContainer so the CTA lines up with the item quantity stepper
const ITEM_PRICE_COLUMN_MIN_WIDTH = "45px";

const BLACK_PLAN_BACKGROUND = "linear-gradient(273deg, #F5E8DE 5.1%, rgba(245, 232, 222, 0.00) 91.55%)";
const DEFAULT_BACKGROUND = "linear-gradient(273deg, #FFF0EC 5.1%, #FFF 64.07%)";

export const Container = styled.div<CommonStyle & { isCartV3?: boolean }>(({ theme, isBlackPlan, isCartV3 }) => {
    let background = DEFAULT_BACKGROUND;
    if (isCartV3) {
        background = theme.colors[theme.colorMode].background_Primary;
    } else if (isBlackPlan) {
        background = BLACK_PLAN_BACKGROUND;
    }

    return {
        position: "relative",
        zIndex: 0,
        padding: theme.spacing.small,
        background,
        borderRadius: `${theme.cornerRadius.small}`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "row" as CSSObject["flexDirection"],
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap" as CSSObject["flexWrap"],
        gap: theme.spacing.xxSmall,
    };
});

export const TextContainer = styled.div(() => ({
    flex: 2,
    display: "flex",
    flexDirection: "column" as CSSObject["flexDirection"],
    alignItems: "flex-start",
}));

export const CtaAndPriceContainer = styled.div(() => ({
    display: "flex",
    flexDirection: "row" as CSSObject["flexDirection"],
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
}));

export const CtaWithPriceRow = styled.div<{ newPrice: string }>(({ newPrice }) => ({
    display: "flex",
    flex: newPrice ? 1 : 0,
    justifyContent: "right",
}));

export const ChangePlanCtaContainer = styled.div(() => ({
    flexBasis: "100%",
    width: "100%",
}));

export const PriceContainer = styled.div<{ isShownPrice: boolean }>(({ isShownPrice }) => ({
    display: "flex",
    flexDirection: "column" as CSSObject["flexDirection"],
    justifyContent: "center",
    alignItems: "flex-end",
    textAlign: "right" as CSSObject["textAlign"],
    minWidth: isShownPrice ? ITEM_PRICE_COLUMN_MIN_WIDTH : "auto",
}));

export const BasePrice = styled(Text)(() => ({
    marginBottom: "1px",
}));

export const StandAloneWidgetWrapper = styled.div<{ isCartV3?: boolean }>(({ theme, isCartV3 }) => ({
    padding: theme.spacing.xxSmall,
    borderRadius: theme.cornerRadius.medium,
    margin: `0 ${theme.spacing.medium} ${theme.spacing.medium} ${theme.spacing.medium}`,
    backgroundColor: theme.colors[theme.colorMode].background_Primary,

    ...(isCartV3 && {
        border: `1px solid ${theme.colors[theme.colorMode].border_Inverse_Primary}`,
        boxShadow: "0 1px 4px 0 rgba(0, 0, 0, 0.08)",
    }),
}));
