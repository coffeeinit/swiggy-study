import React from "react";

// types
import { CardFooter } from "@swiggy-private/cart-types";

// dls
import { SpriteIconWeb } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { Image as DLSImage } from "@swiggy-private/dls-web-core/dist/components/Image";

// constants
import { APPLY_COUPON_MODAL_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { POR_REVAMP_CALLOUT_ICON_WIDTH } from "./constants";

// styles
import { CardFooterContentWrapper, CardFooterTextContainer, PaymentCallout } from "./styles/CartModal.styles";

interface CartModalCardFooterProps {
    cardFooter?: CardFooter;
    onClick: VoidFunction;
}

/** New POR flow only: the payment callout detached from the card, sliding out from behind it. */
const CartModalCardFooter: React.FC<CartModalCardFooterProps> = ({ cardFooter, onClick }) => {
    return (
        <PaymentCallout data-testid={APPLY_COUPON_MODAL_TEST_IDS.CART_APPLY_COUPON_MODAL_CARD_FOOTER} onClick={onClick}>
            <CardFooterContentWrapper>
                <DLSImage
                    alt={"PAYMENT_LOGO"}
                    cloudinaryId={cardFooter?.icon}
                    width={POR_REVAMP_CALLOUT_ICON_WIDTH}
                    cloudinaryHeight={100}
                    fit="contain"
                />
                <CardFooterTextContainer>
                    <Text
                        variant="V2.body3.neutral.bold"
                        color="text_Highest_Emphasis"
                        data-testid={APPLY_COUPON_MODAL_TEST_IDS.CART_APPLY_COUPON_MODAL_CARD_FOOTER_TEXT}
                    >
                        {cardFooter?.text ?? ""}
                    </Text>
                    <Text
                        as="span"
                        variant="V2.overline.neutral.regular"
                        color="text_Med_Emphasis"
                        data-testid={APPLY_COUPON_MODAL_TEST_IDS.CART_APPLY_COUPON_MODAL_CARD_FOOTER_SUBTEXT}
                    >
                        {cardFooter?.subtext ?? ""}
                    </Text>
                </CardFooterTextContainer>
            </CardFooterContentWrapper>
            <SpriteIconWeb iconName="arrowFront20" fillColor="rain" strokeColor="text_Highest_Emphasis" />
        </PaymentCallout>
    );
};

export default React.memo(CartModalCardFooter);
