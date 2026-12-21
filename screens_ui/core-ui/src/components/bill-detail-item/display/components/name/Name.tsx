// deps
import React, { memo, ReactElement, useState, useCallback, useRef } from "react";

// internal-deps
import { RenderingDetails } from "@swiggy-private/cart-types";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";

// components
import { Tooltip } from "../../../tooltip";

// styles
import { TooltipTrigger, DisplayTextLogo } from "../../../styles";

interface NameProps {
    itemData: RenderingDetails;
    onClickInfoIcon?: (key: string) => void;
    canShowTooltip?: (itemData: RenderingDetails) => boolean;
}

const Name = ({ itemData, onClickInfoIcon, canShowTooltip }: NameProps): ReactElement => {
    const [showTooltip, setShow] = useState(false);
    const triggerRef = useRef(null);
    const [position, setPosition] = useState({
        x: 0,
        y: 0,
    });

    const handleClick = useCallback(
        (event) => {
            if (!showTooltip && event.target) {
                typeof onClickInfoIcon === "function" && onClickInfoIcon(itemData.key);
                const { x, y, width } = event.target.getBoundingClientRect();
                setPosition({ x: x + width / 2, y });
                setShow(true);
            }
        },
        [showTooltip, onClickInfoIcon, itemData],
    );
    return (
        <>
            {canShowTooltip?.(itemData) ? (
                <>
                    <TooltipTrigger onClick={handleClick} ref={triggerRef} data-testid={`${itemData.key}_ITEM_NAME`}>
                        {itemData.display_text}
                    </TooltipTrigger>

                    {showTooltip && (
                        <Tooltip
                            position={position}
                            widgetSize={"170"}
                            triggerRef={triggerRef}
                            hide={(): void => setShow(false)}
                        >
                            <div>{itemData.info_text}</div>
                        </Tooltip>
                    )}
                </>
            ) : (
                <Text
                    asElement="div"
                    variant="V2.body2.neutral.regular"
                    color="text_Med_Emphasis"
                    data-testid={`${itemData.key}_ITEM_NAME`}
                >
                    {itemData?.meta?.logoId && (
                        <>
                            <DisplayTextLogo as="div">
                                <Image cloudinaryId={itemData.meta.logoId} width="15px" fit="contain" />
                            </DisplayTextLogo>{" "}
                        </>
                    )}
                    {itemData.display_text}
                </Text>
            )}
        </>
    );
};

export default memo(Name);
