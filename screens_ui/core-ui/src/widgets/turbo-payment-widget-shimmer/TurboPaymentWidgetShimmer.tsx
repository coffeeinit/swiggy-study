import React, { memo, ReactElement } from "react";

import {
    BlockContent,
    Col,
    FixedBottomBlock,
    Line,
    PaymentMethodIcon,
    PaymentMethodLine,
    PayButton,
    Row,
} from "./style";

// Inlined (from payment-test-ids) to avoid a sync dependency on payment-test-ids.
const TURBO_PAYMENT_WIDGET_SHIMMER_TEST_ID = "tur-pay-wid_shim";

// Mirrors the V2 turbo-payment-widget layout (two-column: payment-method info on the
// left, pay button on the right) so the shimmer doesn't reflow when the real V2 widget
// mounts on top of it.
const SHIMMER_DIMENSIONS = {
    ICON_HEIGHT: 12,
    ICON_WIDTH: 10,
    METHOD_HEIGHT: 12,
    METHOD_WIDTH: 40,
    LINE_HEIGHT: 15,
    LINE_WIDTH: 65,
    PAY_HEIGHT: 52,
    PAY_WIDTH: 100,
};

function TurboPaymentWidgetShimmer(): ReactElement {
    return (
        <FixedBottomBlock
            data-testid={TURBO_PAYMENT_WIDGET_SHIMMER_TEST_ID}
            role="status"
            aria-busy="true"
            aria-label="Loading payment options"
        >
            <BlockContent>
                <Row>
                    <Col>
                        <Row>
                            <PaymentMethodIcon
                                height={SHIMMER_DIMENSIONS.ICON_HEIGHT}
                                width={SHIMMER_DIMENSIONS.ICON_WIDTH}
                            />
                            <PaymentMethodLine
                                height={SHIMMER_DIMENSIONS.METHOD_HEIGHT}
                                width={SHIMMER_DIMENSIONS.METHOD_WIDTH}
                            />
                        </Row>
                        <Line height={SHIMMER_DIMENSIONS.LINE_HEIGHT} width={SHIMMER_DIMENSIONS.LINE_WIDTH} />
                    </Col>

                    <Col>
                        <PayButton width={SHIMMER_DIMENSIONS.PAY_WIDTH} height={SHIMMER_DIMENSIONS.PAY_HEIGHT} />
                    </Col>
                </Row>
            </BlockContent>
        </FixedBottomBlock>
    );
}

export default memo(TurboPaymentWidgetShimmer);
