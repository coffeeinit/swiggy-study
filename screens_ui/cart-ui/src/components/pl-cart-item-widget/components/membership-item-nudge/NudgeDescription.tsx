import React, { memo } from "react";

// components
import { SpriteIconWeb } from "@swiggy-private/dls-web-icons/dist/SpriteIconWeb";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { getDescriptionParts } from "./helpers";
import { Chevron, DescriptionButton, DescriptionSlot, DescriptionText, LastWord } from "./styles";
import { NudgeDescriptionProps } from "./type";

const NudgeDescription = ({ description, onDescriptionClick }: NudgeDescriptionProps) => {
    const hasDescription = description?.some((item) => !isEmpty(item.text)) ?? false;

    if (!hasDescription) {
        return null;
    }

    return (
        <DescriptionSlot>
            {description?.map((item, index) => {
                if (isEmpty(item.text)) {
                    return null;
                }

                const redirectLink = item.redirectLink;
                const isClickable = !isEmpty(redirectLink);
                const { leadingText, lastWord } = getDescriptionParts(item.text);
                const textProps = {
                    variant: item.properties?.dls?.textVariant || "V2.body3.neutral.regular",
                    color: item.properties?.dls?.textColor || "text_Med_Emphasis",
                    style: item.properties?.style,
                };

                if (!isClickable) {
                    return (
                        <DescriptionText
                            key={`${item.text}-${index}`}
                            {...textProps}
                            data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.DESCRIPTION}
                        >
                            {item.text}
                        </DescriptionText>
                    );
                }

                return (
                    <DescriptionButton
                        key={`${item.text}-${index}`}
                        type="button"
                        onClick={() => onDescriptionClick(redirectLink || "")}
                        data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.DESCRIPTION}
                    >
                        {!isEmpty(leadingText) && <DescriptionText {...textProps}>{`${leadingText} `}</DescriptionText>}
                        <LastWord>
                            <DescriptionText {...textProps}>{lastWord}</DescriptionText>
                            <Chevron>
                                <SpriteIconWeb iconName="chevronRight12" fillColor="text_Low_Emphasis" />
                            </Chevron>
                        </LastWord>
                    </DescriptionButton>
                );
            })}
        </DescriptionSlot>
    );
};

export default memo(NudgeDescription);
