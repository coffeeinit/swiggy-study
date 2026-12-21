import React, { memo, ReactElement } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

import type { EnterCouponCodeButtonProps } from "@cart-ui/interfaces/CouponListing";
import { EnterCodeButton } from "./styles";

function EnterCouponCodeButton({ label, onClick }: EnterCouponCodeButtonProps): ReactElement {
    return (
        <EnterCodeButton type="button" onClick={onClick}>
            <Text variant="V2.overline.neutral.regular" color="text_Low_Emphasis">
                {label}
            </Text>
        </EnterCodeButton>
    );
}

export default memo(EnterCouponCodeButton);
