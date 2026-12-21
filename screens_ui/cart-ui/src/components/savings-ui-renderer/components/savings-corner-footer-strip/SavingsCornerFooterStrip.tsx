// deps
import React, { memo, useCallback, useRef } from "react";

// internal deps
import { ElementObserver, replaceText } from "@swiggy-private/core-ui";
import { SavingsCornerFooterStripData } from "@swiggy-private/cart-types";
import { SAVINGS_CORNER_FOOTER_STRIP_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { isEmpty } from "@swiggy-private/js-utils";
import { ITypography, IColors } from "@swiggy-private/dls-web-common/dist/components/types";

// styles
import { Container, Shimmer, StripContent, StripText } from "./styles";

const DEFAULT_TEXT_VARIANT: keyof ITypography = "V2.body3.neutral.medium";
const DEFAULT_TEXT_COLOR: keyof IColors = "rain";

export interface SavingsCornerFooterStripProps {
    data?: SavingsCornerFooterStripData;
    isCartV3?: boolean;
    tightenTopSpacing?: boolean;
}

const SavingsCornerFooterStrip = ({
    data,
    tightenTopSpacing = false,
    isCartV3 = false,
}: SavingsCornerFooterStripProps) => {
    const hasSentImpression = useRef(false);
    const onLoad = data?.onLoad;

    const onViewEnter = useCallback(() => {
        if (hasSentImpression.current) {
            return;
        }
        hasSentImpression.current = true;
        onLoad?.();
    }, [onLoad]);

    const textVariant = data?.textVariant ?? DEFAULT_TEXT_VARIANT;
    const textColor = data?.textColor ?? DEFAULT_TEXT_COLOR;
    if (isEmpty(data?.text)) {
        return null;
    }

    const strip = (
        <Container
            bgColor={data?.backgroundColor}
            $tightenTopSpacing={tightenTopSpacing}
            data-testid={SAVINGS_CORNER_FOOTER_STRIP_TEST_IDS.CONTAINER}
            isCartV3={isCartV3}
        >
            {data?.showShimmer ? (
                <Shimmer
                    $shimmerStripColor={data?.shimmerStripColor}
                    data-testid={SAVINGS_CORNER_FOOTER_STRIP_TEST_IDS.SHIMMER}
                />
            ) : null}
            <StripContent>
                <StripText
                    asElement="div"
                    variant={textVariant}
                    color={textColor}
                    data-testid={SAVINGS_CORNER_FOOTER_STRIP_TEST_IDS.TEXT}
                >
                    {data?.text && replaceText(data.text, undefined, true)}
                </StripText>
            </StripContent>
        </Container>
    );

    return onLoad ? <ElementObserver onViewEnter={onViewEnter}>{strip}</ElementObserver> : strip;
};

export default memo(SavingsCornerFooterStrip);
