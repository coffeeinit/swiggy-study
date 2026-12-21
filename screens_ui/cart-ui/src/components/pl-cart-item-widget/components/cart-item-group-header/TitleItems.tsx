import React, { memo } from "react";

// components
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

import { GROUP_HEADER_ICON_CLOUDINARY_SIZE } from "./constants";
import { HeaderIcon, HeaderTitle } from "./styles";
import { TitleItemsProps } from "./type";

const TitleItems = ({ title }: TitleItemsProps) => {
    if (isEmpty(title)) {
        return null;
    }

    return (
        <>
            {title.map((item, index) => {
                if (item.type === "icon") {
                    if (isEmpty(item.icon)) {
                        return null;
                    }

                    return (
                        <HeaderIcon
                            key={`${item.icon}-${index}`}
                            style={item.properties?.style}
                            data-testid={PL_CART_ITEM_TEST_IDS.GROUP_HEADER.ICON}
                        >
                            <Image
                                cloudinaryId={item.icon}
                                width={item.properties?.style?.width}
                                height={item.properties?.style?.height}
                                cloudinaryWidth={GROUP_HEADER_ICON_CLOUDINARY_SIZE}
                                cloudinaryHeight={GROUP_HEADER_ICON_CLOUDINARY_SIZE}
                            />
                        </HeaderIcon>
                    );
                }

                if (item.type === "text") {
                    if (isEmpty(item.text)) {
                        return null;
                    }

                    return (
                        <HeaderTitle
                            key={`${item.text}-${index}`}
                            variant={item.properties?.dls?.textVariant ?? "V2.body2.neutral.bold"}
                            color={item.properties?.dls?.textColor}
                            style={item.properties?.style}
                            data-testid={PL_CART_ITEM_TEST_IDS.GROUP_HEADER.TITLE}
                        >
                            {item.text}
                        </HeaderTitle>
                    );
                }

                return null;
            })}
        </>
    );
};

export default memo(TitleItems);
