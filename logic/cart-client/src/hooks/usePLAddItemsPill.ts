import { useCallback } from "react";

// hooks
import { useSessionStorage } from "@swiggy-private/checkout-core";

// helpers
import { isCartContainBoltItems } from "@cart-client/helpers/Cart";

// constants
import { AUTO_ADD_OR_ONE_TAP_PLAN_TYPE_SESSION_KEY } from "@cart-client/constants/StorageKeys";

// types
import { GiftingReviewedCart } from "@cart-client/interfaces/GiftingCart";
import { ReviewedCart } from "@cart-client/interfaces/Cart";

interface UsePLAddItemsPillProps {
    cartResponse?: ReviewedCart | GiftingReviewedCart | null;
    goToMenu?: (restaurantId?: string | number) => void;
    restaurantId?: string | number;
}

export const usePLAddItemsPill = ({ cartResponse, goToMenu, restaurantId }: UsePLAddItemsPillProps) => {
    const [autoAddPlan] = useSessionStorage(AUTO_ADD_OR_ONE_TAP_PLAN_TYPE_SESSION_KEY, "");
    const isCartBoltEnabled = isCartContainBoltItems(cartResponse?.data);

    const handleAddItemsClick = useCallback(() => {
        goToMenu?.(restaurantId?.toString());
    }, [goToMenu, restaurantId]);

    return { autoAddPlan, isCartBoltEnabled, handleAddItemsClick };
};
