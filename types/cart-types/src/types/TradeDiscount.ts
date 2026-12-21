import { IColors } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export interface TradeDiscountSuccessCard {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    is_reward_offer: boolean;
    subtitle: string;
    savings: string;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    logo_id: string;
    // eslint-disable-next-line @typescript-eslint/naming-convention
    extra_savings_callout?: [
        {
            text: string;
        },
    ];
    // eslint-disable-next-line @typescript-eslint/naming-convention
    td_success_card_type?: TDSuccessCardType;
    title?: string;
    cashbackPercentage?: number;
    cta?: {
        text: string;
        color: keyof IColors;
    };
}

export enum TDSuccessCardType {
    OFFER_CARD_TYPE_INVALID = "OFFER_CARD_TYPE_INVALID",
    OFFER_CARD_TYPE_REWARD_OFFER = "OFFER_CARD_TYPE_REWARD_OFFER",
    OFFER_CARD_TYPE_VALUE_MEALS = "OFFER_CARD_TYPE_VALUE_MEALS",
    OFFER_CARD_TYPE_POCKET_HERO = "OFFER_CARD_TYPE_POCKET_HERO",
    OFFER_CARD_TYPE_FREEBIE_OFFER = "OFFER_CARD_TYPE_FREEBIE_OFFER",
    OFFER_CARD_TYPE_DEAL_RUSH = "OFFER_CARD_TYPE_DEAL_RUSH",
    OFFER_CARD_TYPE_REFERRAL_OFFER = "OFFER_CARD_TYPE_REFERRAL_OFFER",
    OFFER_CARD_TYPE_TOING_LOOT_DEAL = "OFFER_CARD_TYPE_LOOT_DEAL",
    OFFER_CARD_TYPE_PARTY_DEALS = "OFFER_CARD_TYPE_PARTY_DEALS",
    OFFER_CARD_TYPE_DELIVERY = "OFFER_CARD_TYPE_DELIVERY",
    OFFER_CARD_TYPE_BURN_CASH = "OFFER_CARD_TYPE_BURN_CASH",
    OFFER_CARD_TYPE_BURN_DINECASH = "OFFER_CARD_TYPE_BURN_DINECASH",
    /** Title emphasized (heading1); subtitle/savings as body2 — reverse of referral generic layout */
    OFFER_CARD_TYPE_TITLE_EMPHASIS = "OFFER_CARD_TYPE_TITLE_EMPHASIS",
    /** Free Cash opt-in applied; uses the default delight popup layout and bypasses frequency capping */
    OFFER_CARD_TYPE_OPT_IN_REWARD_OFFER = "OFFER_CARD_TYPE_OPT_IN_REWARD_OFFER",
}

/** FoodCash / DineCash auto-apply delight card types (shared by cart-client + cart-ui). */
export const RewardCashBurnTDSuccessCardTypes: readonly TDSuccessCardType[] = [
    TDSuccessCardType.OFFER_CARD_TYPE_BURN_CASH,
    TDSuccessCardType.OFFER_CARD_TYPE_BURN_DINECASH,
];

export const GenericTDSuccessCardType = [
    TDSuccessCardType.OFFER_CARD_TYPE_REFERRAL_OFFER,
    TDSuccessCardType.OFFER_CARD_TYPE_TOING_LOOT_DEAL,
    TDSuccessCardType.OFFER_CARD_TYPE_PARTY_DEALS,
    ...RewardCashBurnTDSuccessCardTypes,
];

export const TitleEmphasisTDSuccessCardType = [TDSuccessCardType.OFFER_CARD_TYPE_TITLE_EMPHASIS];
