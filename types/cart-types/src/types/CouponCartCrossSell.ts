/* eslint-disable @typescript-eslint/naming-convention */
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types.internal";

export enum CouponCartCrossSellState {
    LOCKED = "locked",
    UNLOCKED = "unlocked",
    REDEEMED = "redeemed",
}

export interface CouponCartCrossSellDLSProperties {
    textVariant?: keyof ITypography;
    textColor?: keyof IColors;
}

export interface CouponCartCrossSellPrimitiveProperties {
    dls?: CouponCartCrossSellDLSProperties;
    style?: Record<string, string | number>;
}

export interface CouponCartCrossSellImage {
    type: "image";
    imageId: string;
    properties?: CouponCartCrossSellPrimitiveProperties;
}

export interface CouponCartCrossSellText {
    type: "text";
    text: string;
    properties?: CouponCartCrossSellPrimitiveProperties;
}

export interface CouponCartCrossSellCtaButton {
    text: string;
    ctaAction?: string;
    properties?: CouponCartCrossSellPrimitiveProperties;
}

export interface CouponCartCrossSellIcon {
    id: string;
    size?: number;
}

export interface CouponCartCrossSellCtaInfo {
    cta_button?: CouponCartCrossSellCtaButton;
    left_icon?: CouponCartCrossSellIcon;
    right_icon?: CouponCartCrossSellIcon;
}

export interface CouponCartCrossSellContent {
    image?: CouponCartCrossSellImage;
    title?: CouponCartCrossSellText;
    sub_title?: CouponCartCrossSellText;
    cta_info?: CouponCartCrossSellCtaInfo;
    state: CouponCartCrossSellState | `${CouponCartCrossSellState}`;
    base_price?: string;
    final_price?: string;
    offer_id: string;
}

export interface CouponCartCrossSellDetails {
    header?: string;
    content: CouponCartCrossSellContent;
    footer?: string;
}

export interface CouponCartCrossSellCard {
    version?: string;
    "widget-style"?: string;
    "widget-type": "ads_cart_voucher_cross_sell";
    details: CouponCartCrossSellDetails;
    footer?: string;
}

export interface AdsCartVoucherOfferAppliedPopup {
    header_image?: string;
    title?: string;
    sub_title?: string;
    cta?: {
        text?: string;
    };
}

export interface AdsCartVoucherCrossSellWidgetRequest {
    offer_id: string;
    customer_optin: boolean;
    disable_auto_apply: boolean;
}

/** localStorage: { offer_id, isRemove: false } default | { offer_id, isRemove: true } after remove */
export type StoredAdsCartVoucherManualRemove = {
    offer_id: string;
    isRemove: boolean;
};

export const ADS_CART_VOUCHER_CROSS_SELL_WIDGET_KEY = "ads_cart_voucher_cross_sell_widget" as const;
