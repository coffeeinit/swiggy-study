import {
    CouponListingPLWidgetTypes,
    ICouponPaymentMethodTab,
    ICouponPaymentMethodTabs,
} from "@swiggy-private/cart-types";
import { COUPON_GROUP_TYPES, CouponInfo, ICouponCard } from "@swiggy-private/core-ui";
import { isEmpty } from "@swiggy-private/js-utils";
import type { IPLWidgetControllerCards } from "@swiggy-private/dls-react-mxn/dist/WidgetController/PLWidgetController/type";

/** The widget payload of a listing card. The widget controller types it loosely, so it is narrowed here only. */
const getWidgetAs = <T>(card: IPLWidgetControllerCards): T => card.card.card as unknown as T;
const withWidget = (card: IPLWidgetControllerCards, widget: ICouponCard): IPLWidgetControllerCards => ({
    ...card,
    card: { ...card.card, card: widget as unknown as IPLWidgetControllerCards["card"]["card"] },
});
const getWidget = (card: IPLWidgetControllerCards) => getWidgetAs<{ "@type"?: string }>(card);

const isPaymentMethodTabsCard = (card: IPLWidgetControllerCards): boolean =>
    getWidget(card)["@type"] === CouponListingPLWidgetTypes.PAYMENT_METHOD_TABS;

/** Slicers exactly as the backend sent them (order, selected and disabled state included). */
export const getPaymentMethodTabs = (cards: IPLWidgetControllerCards[] = []): ICouponPaymentMethodTab[] =>
    (() => {
        const tabsCard = cards.find(isPaymentMethodTabsCard);
        return tabsCard ? getWidgetAs<ICouponPaymentMethodTabs>(tabsCard).tabs : undefined;
    })() ?? [];

/** Keeps only selected slicer ids that still exist in the refreshed tabs and can be toggled (not disabled). */
export const pruneSelectedTabIds = (selectedIds: string[], tabs: ICouponPaymentMethodTab[]): string[] => {
    const selectableIds = new Set(tabs.filter((tab) => !tab.disabled).map((tab) => tab.id));
    const pruned = selectedIds.filter((id) => selectableIds.has(id));
    return pruned.length === selectedIds.length ? selectedIds : pruned;
};

export const hasCouponSections = (cards: IPLWidgetControllerCards[]): boolean =>
    cards.some((card) => getWidget(card)["@type"] === CouponListingPLWidgetTypes.COUPON_CARD);

const isCouponInSelectedGroups = (coupon: CouponInfo, selectedIds: string[]): boolean =>
    (coupon.paymentGroupFilterKey ?? []).some((key) => selectedIds.includes(key));

/**
 * Removes the slicer widget (rendered outside MxN) and, when slicers are selected, keeps only coupons whose
 * `paymentGroupFilterKey` matches one of them. The applied section is never filtered. Sections left empty
 * are dropped; backend order is kept.
 */
export const filterCouponListingCards = (
    cards: IPLWidgetControllerCards[] = [],
    selectedIds: string[],
): IPLWidgetControllerCards[] => {
    const cardsWithoutSlicers = cards.filter((card) => !isPaymentMethodTabsCard(card));
    if (isEmpty(selectedIds)) {
        return cardsWithoutSlicers;
    }

    return cardsWithoutSlicers.reduce<IPLWidgetControllerCards[]>((acc, card) => {
        const section = getWidgetAs<ICouponCard>(card);
        if (
            getWidget(card)["@type"] !== CouponListingPLWidgetTypes.COUPON_CARD ||
            section.type === COUPON_GROUP_TYPES.APPLIED_OFFERS
        ) {
            acc.push(card);
            return acc;
        }

        const coupons = (section.coupons ?? []).filter((coupon) => isCouponInSelectedGroups(coupon, selectedIds));
        if (!isEmpty(coupons)) {
            acc.push(withWidget(card, { ...section, coupons }));
        }
        return acc;
    }, []);
};
