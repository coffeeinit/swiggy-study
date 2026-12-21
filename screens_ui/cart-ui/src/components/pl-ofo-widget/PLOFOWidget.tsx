import React, { memo, useMemo } from "react";

import { isEmpty } from "@swiggy-private/js-utils";
import { PLOFODetails, PLBillTextPrimitive } from "@swiggy-private/cart-types";
import { PL_OFO_WIDGET_TEST_IDS } from "@swiggy-private/cart-test-ids";
import { SpriteIconWeb } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb";

import { BillText } from "@cart-ui/components/pl-bill-primitives";
import {
    ChevronWrapper,
    Container,
    ContentRow,
    CtaColumn,
    IconWrapper,
    TextColumn,
    WidgetCard,
    WidgetIcon,
} from "./styles";

export interface PLOFOWidgetProps {
    details: PLOFODetails;
    onClick: VoidFunction;
}

const DEFAULT_ICON_SIZE = "24px";

const PLOFOWidget = ({ details, onClick }: PLOFOWidgetProps) => {
    const hasCta = !isEmpty(details.cta);

    const accessibilityLabel = useMemo(
        () =>
            [...details.title, ...(details.cta ?? [])]
                .map((item) => item.text)
                .filter(Boolean)
                .join(", "),
        [details.cta, details.title],
    );

    const iconWidth = String(details.icon?.properties?.style?.width ?? DEFAULT_ICON_SIZE);
    const iconHeight = String(details.icon?.properties?.style?.height ?? DEFAULT_ICON_SIZE);

    return (
        <WidgetCard cornerRadius="medium" background="background_Primary">
            <Container
                data-testid={PL_OFO_WIDGET_TEST_IDS.CONTAINER}
                role="button"
                aria-label={accessibilityLabel}
                tabIndex={0}
                onClick={onClick}
            >
                <ContentRow>
                    {details.icon?.icon ? (
                        <IconWrapper data-testid={PL_OFO_WIDGET_TEST_IDS.ICON}>
                            <WidgetIcon cloudinaryId={details.icon.icon} alt="" width={iconWidth} height={iconHeight} />
                        </IconWrapper>
                    ) : null}
                    <TextColumn data-testid={PL_OFO_WIDGET_TEST_IDS.TEXT_COLUMN}>
                        {details.title.map((item, index) => (
                            <BillText key={`${item.text}-${index}`} item={item} />
                        ))}
                    </TextColumn>
                </ContentRow>
                {hasCta ? (
                    <CtaColumn data-testid={PL_OFO_WIDGET_TEST_IDS.CTA}>
                        {details.cta?.map((item: PLBillTextPrimitive, index: number) => (
                            <BillText key={`${item.text}-${index}`} item={item} />
                        ))}
                    </CtaColumn>
                ) : (
                    <ChevronWrapper data-testid={PL_OFO_WIDGET_TEST_IDS.CHEVRON}>
                        <SpriteIconWeb iconName="chevronRight12" fillColor="text_Low_Emphasis" />
                    </ChevronWrapper>
                )}
            </Container>
        </WidgetCard>
    );
};

export default memo(PLOFOWidget);
