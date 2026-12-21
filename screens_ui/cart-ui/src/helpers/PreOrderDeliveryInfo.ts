import { IPreOrderData } from "@swiggy-private/cart-types";
import { FormatTextToHtml } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";

const HTML_ESCAPES: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

// Escape before token replacement so annotation markup stays text while [[bold]] and ((color|...)) still format.
const escapeHtmlText = (value: string): string => value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);

export const getPreOrderDeliveryInfo = (preOrderData?: IPreOrderData) => {
    if (!preOrderData || isEmpty(preOrderData)) {
        return null;
    }
    return preOrderData.delivery_slot_info;
};

export const formatCartHeaderAnnotationHtml = (text: string | null): string => {
    if (isEmpty(text)) {
        return "";
    }
    return new FormatTextToHtml(escapeHtmlText(text ?? ""))
        .getColorText()
        .getSwiggyOneSavingsHighlightedText()
        .getSavingsHighlightedText()
        .getStrikethroughText()
        .getBoldText()
        .getNewLine().val;
};
