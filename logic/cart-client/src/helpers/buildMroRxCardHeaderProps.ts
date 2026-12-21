import { ComponentProps } from "react";

import { CART_STATUS_CODES, MROChildCart, ReviewedCart } from "@swiggy-private/cart-types";
import { MRORxCardHeader } from "@swiggy-private/cart-ui";
import { isEmpty } from "@swiggy-private/js-utils";

import { hasSelectedAddress } from "@cart-client/helpers/CartFooter";

export type MroRxCardHeaderProps = ComponentProps<typeof MRORxCardHeader>;

export type MroRxCardHeaderDeliverySpeed = Pick<
    MroRxCardHeaderProps,
    | "deliverySpeedWidgetInfoV2"
    | "onDeliverySpeedItemClick"
    | "hideDeliverySpeedCrouton"
    | "selectedSlaOption"
    | "deliverySpeedCroutonText"
    | "deliverySpeedCroutonSubText"
    | "deliverySpeedCroutonIcon"
    | "onCroutonClick"
    | "onCroutonLoad"
    | "onOptInWidgetClick"
    | "selectedAddress"
>;

interface BuildMroRxCardHeaderPropsParams {
    cart: MROChildCart;
    cartResponse: ReviewedCart | null | undefined;
    menuCallout: MroRxCardHeaderProps["calloutInfo"];
    goToMenu: (restaurantId?: string | number) => void;
    deliverySpeed: MroRxCardHeaderDeliverySpeed | undefined;
    isMROCart?: boolean;
}

export const buildMroRxCardHeaderProps = ({
    cart,
    cartResponse,
    menuCallout,
    goToMenu,
    deliverySpeed,
    isMROCart = false,
}: BuildMroRxCardHeaderPropsParams): MroRxCardHeaderProps | undefined => {
    if (!deliverySpeed || isEmpty(deliverySpeed.deliverySpeedWidgetInfoV2)) {
        return undefined;
    }

    const isRegularCartSuccess = cartResponse?.statusCode === CART_STATUS_CODES.SUCCESS;

    return {
        ...deliverySpeed,
        cart,
        calloutInfo: menuCallout,
        hasMroCartError: isMROCart ? cart.statusCode != CART_STATUS_CODES.SUCCESS : false,
        showHeaderSla: isMROCart || isRegularCartSuccess,
        isAddressSelected: hasSelectedAddress(cartResponse?.data?.addresses),
        goToMenu,
    };
};
