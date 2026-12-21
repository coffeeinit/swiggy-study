/**
 * The PL contract sends an item's name as a list of icon/text nodes rather than plain
 * strings. These helpers derive display data from that node list: the veg type from the
 * icon node, the joined name text, and the customisation summary from selected choices.
 */
import { VEG_TYPE } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";

import { NON_VEG_ICON, VEG_ICON } from "./constants";
import { CartItemNameItem, CartItemSelectedChoice } from "./type";

export const getFoodSymbolType = (icon: string): VEG_TYPE => {
    if (icon === NON_VEG_ICON) {
        return VEG_TYPE.NON_VEG;
    }

    if (icon === VEG_ICON) {
        return VEG_TYPE.VEG;
    }

    return VEG_TYPE.EGG;
};

export const getCustomisationText = (
    selectedAddons: CartItemSelectedChoice[] = [],
    selectedVariants: CartItemSelectedChoice[] = [],
): string =>
    [...selectedAddons, ...selectedVariants]
        .map((choice) => choice.name)
        .filter((choiceName) => !isEmpty(choiceName))
        .join(", ");

export const getItemNameText = (name: CartItemNameItem[] = []): string =>
    name
        .filter(
            (item): item is Extract<CartItemNameItem, { type: "text" }> => item.type === "text" && !isEmpty(item.text),
        )
        .map((item) => item.text)
        .join(" ");

export const getNameIconVegType = (name: CartItemNameItem[] = []): VEG_TYPE | undefined => {
    const iconItem = name.find(
        (item): item is Extract<CartItemNameItem, { type: "icon" }> => item.type === "icon" && !isEmpty(item.icon),
    );
    if (!iconItem) {
        return undefined;
    }
    return getFoodSymbolType(iconItem.icon);
};
