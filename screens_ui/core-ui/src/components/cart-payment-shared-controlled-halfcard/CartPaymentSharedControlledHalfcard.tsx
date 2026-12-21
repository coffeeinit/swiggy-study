import React, { memo, ReactElement } from "react";

import { Portal } from "../portal";

import { CART_PAYMENT_SHARED_CONTROLLED_HALF_CARD_ROOT_ID } from "./constants";
import styles from "./CartPaymentSharedControlledHalfcard.scss";

export interface CartPaymentSharedControlledHalfcardProps {
    id?: string;
}

/**
 * Empty portal host for half cards controlled from payment-ui while cart owns the DOM mount.
 * Stack at `$overlay-zindex + 2` so content sits above delight popup and default half cards.
 */
function CartPaymentSharedControlledHalfcard({
    id = CART_PAYMENT_SHARED_CONTROLLED_HALF_CARD_ROOT_ID,
}: CartPaymentSharedControlledHalfcardProps): ReactElement {
    return (
        <Portal>
            <div id={id} className={styles.root} />
        </Portal>
    );
}

export default memo(CartPaymentSharedControlledHalfcard);
