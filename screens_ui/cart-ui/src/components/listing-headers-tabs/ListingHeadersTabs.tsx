import React, { memo, ReactElement, useEffect, useRef } from "react";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { isEmpty } from "@swiggy-private/js-utils";

import type { ListingHeadersTabsProps } from "@cart-ui/interfaces/CouponListing";
import { TabButton, TabIndicator, TabLabel, TabsRow, NewTagWrapper } from "./styles";
import { NewTag } from "@swiggy-private/core-ui";
import { buildListingHeaderTabImpressionEntries } from "@cart-ui/helpers/PaymentMethodSlicers";

function ListingHeadersTabs<TId extends string = string>({
    tabs,
    activeTabId,
    onTabChange,
    onTabsImpression,
}: ListingHeadersTabsProps<TId>): ReactElement {
    const hasFiredTabsImpression = useRef(false);

    useEffect(() => {
        if (!onTabsImpression || hasFiredTabsImpression.current || tabs.length === 0) {
            return;
        }
        hasFiredTabsImpression.current = true;
        onTabsImpression(buildListingHeaderTabImpressionEntries(tabs, activeTabId));
    }, [activeTabId, onTabsImpression, tabs]);

    return (
        <TabsRow role="tablist">
            {tabs.map(({ id, title, tagText }) => {
                const isSelected = id === activeTabId;
                return (
                    <TabButton
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onTabChange(id)}
                    >
                        <TabLabel>
                            <Text
                                variant={isSelected ? "V2.body2.neutral.bold" : "V2.body2.neutral.regular"}
                                color={isSelected ? "text_Highest_Emphasis" : "text_Med_Emphasis"}
                            >
                                {title}
                            </Text>
                            {!isEmpty(tagText) && (
                                <NewTagWrapper>
                                    <NewTag title={tagText} />
                                </NewTagWrapper>
                            )}
                        </TabLabel>
                        <TabIndicator $isSelected={isSelected} />
                    </TabButton>
                );
            })}
        </TabsRow>
    );
}

export default memo(ListingHeadersTabs) as typeof ListingHeadersTabs;
