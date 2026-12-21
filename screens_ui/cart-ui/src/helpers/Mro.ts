import { DEFAULT_RX_IMAGE } from "@cart-ui/constants/MROCart";
import { MEMBER_COUNT_PLURAL, MEMBER_COUNT_SINGULAR } from "@cart-ui/constants/GroupCart";
import { DeliverySpeedDetail, MROChildCart, MROChildLocalCart, Option } from "@swiggy-private/cart-types";
import { format } from "@swiggy-private/js-utils";

export const getMROChildCartRestaurantName = (child?: MROChildCart | MROChildLocalCart): string => {
    return (child as MROChildCart)?.restaurant_details?.name || (child as MROChildLocalCart)?.restaurantName || "";
};

export const getMROChildCartRestaurantImageId = (child?: MROChildCart | MROChildLocalCart): string => {
    return child?.restaurant_details?.cloudinary_image_id || DEFAULT_RX_IMAGE;
};

export const getSelectedSlaFromSlaOptions = (
    slaOptions: Option[],
    selectedSlaOption: DeliverySpeedDetail | undefined,
): Option | undefined => {
    return slaOptions?.find((option) => option.option === selectedSlaOption?.type);
};

export const getMemberCountText = (memberCount?: number): string => {
    if (!memberCount || memberCount < 1) {
        return "";
    }

    return format(memberCount === 1 ? MEMBER_COUNT_SINGULAR : MEMBER_COUNT_PLURAL, memberCount);
};
