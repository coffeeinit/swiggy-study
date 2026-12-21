import { useCallback, useState } from "react";
import { Storage } from "@swiggy-private/core-ui";

import { CART_ADDRESS_WIDGET_BORDER_SHOWN_SESSION_KEY } from "@cart-client/constants/StorageKeys";

const usePreOrderAddressBorderAnimation = () => {
    // Read once on mount so writing the flag at animation end does not unmount the highlight mid-fade.
    const [showBorderAnimation] = useState(
        () => !(Storage.getItem<boolean>(CART_ADDRESS_WIDGET_BORDER_SHOWN_SESSION_KEY, false) ?? false),
    );

    const onBorderAnimationEnd = useCallback(() => {
        Storage.setItem(CART_ADDRESS_WIDGET_BORDER_SHOWN_SESSION_KEY, true);
    }, []);

    return { showBorderAnimation, onBorderAnimationEnd };
};

export default usePreOrderAddressBorderAnimation;
