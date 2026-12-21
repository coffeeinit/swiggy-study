export type TurboStripEventAction = (
    isNewBanner: boolean,
    bannerId: string,
    stripMsg: string,
    notVisibleReason?: string,
    ppm?: string,
) => void;
export type TurboStripCalloutEventAction = (bannerId: string, calloutText: string) => void;

export interface TurboStripCalloutAnalytics {
    onNudgeImpression?: TurboStripCalloutEventAction;
    onInfoClick?: TurboStripCalloutEventAction;
    onTooltipImpression?: TurboStripCalloutEventAction;
    onTooltipDismiss?: TurboStripCalloutEventAction;
}

export interface TurboStripAnimation {
    messageList: string[];
    frequency: number;
}

export enum TurboStripType {
    STATIC = "STATIC",
    STATIC_INVERSE = "STATIC_INVERSE",
    DYNAMIC_SPLIT_PAY_INFO = "DYNAMIC_SPLIT_PAY_INFO",
    DYNAMIC_PAYMENT_METHOD_FEES_STRIP = "DYNAMIC_PAYMENT_METHOD_FEES_STRIP",
    COD_TRUE_PSLA = "COD_TRUE_PSLA",
}

export enum TurboStripCtaLink {
    PAYMENTS = "PAYMENTS",
    EMI = "EMI",
    APPLE_PAY = "APPLE_PAY",
}

export interface TurboStripCallout {
    text?: string;
}

export interface TurboStripMeta {
    callout?: TurboStripCallout;
}
export interface TurboStripFrequencyCapping {
    enabled?: boolean;
    sessionCap?: number;
    windowCap?: number;
    windowDays?: number;
}

export interface TurboStripData {
    bannerId?: string;
    frequency?: number;
    isNewBanner?: boolean;
    iconUrl?: string;
    stripMsg?: string;
    animation?: TurboStripAnimation;
    type?: TurboStripType;
    cta?: {
        text?: string;
        link?: TurboStripCtaLink;
    };
    meta?: TurboStripMeta;
    frequencyCapping?: TurboStripFrequencyCapping;
    codPslaTurboNotVisibleReason?: string;
}

export interface TurboEventMeta {
    discountText?: string;
    bankName?: string;
}
