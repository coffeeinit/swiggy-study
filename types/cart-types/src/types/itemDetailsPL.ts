/* eslint-disable @typescript-eslint/naming-convention */
import { CSSProperties } from "react";

import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types.internal";

import { ApiMenuCartItem } from "./LocalCart";

export type PLCartItemStyle = CSSProperties;

export interface PLCartItemDls {
    textVariant: keyof ITypography;
    textColor: keyof IColors;
}

export interface PLCartItemNodeProperties {
    dls?: PLCartItemDls;
    style?: PLCartItemStyle;
}

export interface PLMembershipNameIcon {
    type: "icon";
    icon: string;
    properties?: {
        style?: PLCartItemStyle;
    };
}

export interface PLMembershipNameText {
    type: "text";
    text: string;
    properties?: PLCartItemNodeProperties;
}

export type PLMembershipNameItem = PLMembershipNameIcon | PLMembershipNameText;

export interface PLMembershipTextNode {
    type: "text";
    text: string;
    redirectLink?: string;
    properties?: PLCartItemNodeProperties;
}

export enum PL_MEMBERSHIP_ACTION {
    ADD_PLAN = "ADD_PLAN",
    REMOVE_PLAN = "REMOVE_PLAN",
    UPGRADE_PLAN = "UPGRADE_PLAN",
}

export type PLMembershipAction = PL_MEMBERSHIP_ACTION;

export interface PLMembershipCta {
    type?: string;
    text?: string;
    action?: PLMembershipAction;
    properties?: PLCartItemNodeProperties;
}

export interface PLMembershipItem {
    type: "MEMBERSHIP_ITEM";
    item_id?: string;
    is_up_sell?: boolean;
    name?: PLMembershipNameItem[];
    image_id?: string;
    price?: PLMembershipTextNode[];
    description?: PLMembershipTextNode[];
    cta?: PLMembershipCta;
    properties?: {
        style?: PLCartItemStyle;
    };
}

export interface PLRegularCartItemChoice {
    name: string;
}

export interface PLRegularCartItem {
    type: "ITEM";
    item_id?: string;
    uuid?: string;
    name?: PLMembershipNameItem[];
    price?: PLMembershipTextNode[];
    quantity?: number;
    selected_addons?: PLRegularCartItemChoice[];
    selected_variants?: PLRegularCartItemChoice[];
    unavailable?: boolean | null;
    customisable?: boolean;
    category_tag?: string | null;
    // Cake-personalisation eligibility etc. (e.g. SUB_CATEGORY_ELIGIBLE_FOR_CAKE_PERSONALISED_MESSAGE).
    item_tags?: string[];
    image_id?: string;
    item_limit_reached_message?: PLMembershipTextNode | null;
    localCartParams?: ApiMenuCartItem;
}

export interface PLOfferGroupHeader {
    title?: PLMembershipNameItem[];
    subtitle?: PLMembershipTextNode[] | null;
    properties?: {
        style?: PLCartItemStyle;
    };
}

export const PL_CART_ITEM_GROUP_TYPE = {
    MEMBERSHIP_ITEM: "MEMBERSHIP_ITEM",
    MENU_ITEMS_CALLOUT: "MENU_ITEMS_CALLOUT",
    REGULAR: "REGULAR",
    OFFER_GROUP: "OFFER_GROUP",
} as const;

export interface PLCartItemMenuItemsCalloutHalfCard {
    image_url?: string;
    properties?: {
        style?: PLCartItemStyle;
    };
    title?: PLMembershipTextNode[];
    description_list?: PLMembershipTextNode[][];
    action?: PLMembershipTextNode;
}

export interface PLCartItemContentMenuItemsCallout {
    group_type: typeof PL_CART_ITEM_GROUP_TYPE.MENU_ITEMS_CALLOUT;
    message?: PLMembershipTextNode[];
    cta?: PLMembershipTextNode;
    properties?: {
        style?: PLCartItemStyle;
    };
    half_card?: PLCartItemMenuItemsCalloutHalfCard;
}

export interface PLCartItemContentGroup {
    group_type?: string;
    header?: PLOfferGroupHeader | null;
    items?: unknown[];
    properties?: {
        style?: PLCartItemStyle;
    };
}

export const PL_CART_ITEM_FOOTER_TYPE = {
    ADD_ITEMS: "ADD_ITEMS",
    COOKING_REQUESTS: "COOKING_REQUESTS",
    ADD_CUTLERY: "ADD_CUTLERY",
    ADD_MESSAGE_ON_CAKE: "ADD_MESSAGE_ON_CAKE",
} as const;

export interface PLCartItemFooterBase {
    type: string;
    text?: string;
    properties?: PLCartItemNodeProperties;
}

export interface PLCartItemFooterAddItems extends PLCartItemFooterBase {
    type: typeof PL_CART_ITEM_FOOTER_TYPE.ADD_ITEMS;
    link?: string;
}

export interface PLCartItemFooterCookingRequests extends PLCartItemFooterBase {
    type: typeof PL_CART_ITEM_FOOTER_TYPE.COOKING_REQUESTS;
    image_id?: string;
    input_placeholder?: string;
    warning_text?: string;
}

export interface PLCartItemFooterAddCutlery extends PLCartItemFooterBase {
    type: typeof PL_CART_ITEM_FOOTER_TYPE.ADD_CUTLERY;
    is_selected?: boolean;
}

export interface PLCartItemFooterCakeConfig {
    max_characters_limit_per_cake_message?: number;
    max_number_of_cakes_allowed?: number;
    predefined_words_for_cake_message?: string[];
    PMM_widget?: {
        arrow_color?: string;
        image_id?: string;
    };
}

export interface PLCartItemFooterAddMessageOnCake extends PLCartItemFooterBase {
    type: typeof PL_CART_ITEM_FOOTER_TYPE.ADD_MESSAGE_ON_CAKE;
    config?: PLCartItemFooterCakeConfig;
}

export type PLCartItemFooter =
    | PLCartItemFooterAddItems
    | PLCartItemFooterCookingRequests
    | PLCartItemFooterAddCutlery
    | PLCartItemFooterAddMessageOnCake;

export interface PLCartItemDetails {
    restaurant_id?: string | number;
    header: unknown[];
    content: unknown[];
    footer: unknown[];
    style?: PLCartItemStyle;
}
