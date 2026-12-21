import { isEmpty } from "@swiggy-private/js-utils";
import { PLCartItemContentMenuItemsCallout, PLMembershipTextNode } from "@swiggy-private/cart-types";

export const plMembershipTextNodesToPlainText = (nodes?: PLMembershipTextNode[] | null): string =>
    (nodes ?? [])
        .filter((node) => node?.type === "text" && !isEmpty(node.text))
        .map((node) => node.text ?? "")
        .join("");

export const hasPLMenuItemsCalloutMessage = (group: PLCartItemContentMenuItemsCallout): boolean =>
    !isEmpty(plMembershipTextNodesToPlainText(group.message));

export const shouldShowPLMenuItemsCalloutHalfCard = (group: PLCartItemContentMenuItemsCallout): boolean =>
    !isEmpty(group.cta?.text) && !isEmpty(group.half_card);
