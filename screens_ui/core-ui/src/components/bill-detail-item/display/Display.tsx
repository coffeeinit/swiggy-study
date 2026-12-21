import { RENDERING_DETAILS_TYPES } from "@core-ui/constants/RenderingDetails";
import React, { memo, ReactElement, RefObject, useCallback, useMemo } from "react";

import Name from "./components/name";
import { Savings } from "./components/savings";
import { Value } from "./components/value";
import { RenderingDetails } from "@swiggy-private/cart-types";
import { AriaHidden, ScreenReaderOnly } from "@core-ui/components/accessibility";
import { ACCESSIBILITY_TEXTS } from "@core-ui/constants/BillDetails";
import { isEmpty } from "@swiggy-private/js-utils";
import { OneLogoFull, OneLiteLogoFull } from "@core-ui/widgets/swiggy-one-logo";

import {
    Display as DisplayBase,
    RowAlign,
    RowName,
    RowValue,
    ValueCtaText,
    Icon,
    IconOneLite,
} from "../styles";

export interface DisplayProps {
    itemData: RenderingDetails;
    totalSavings?: number;
    discountType?: string;
    isInTooltip?: boolean;
    onItemClick?: (itemType: string) => void;
    onClickInfoIcon?: (key: string) => void;
    isOfferPack?: boolean;
    planAddedRef?: RefObject<HTMLDivElement>;
    isSuperItem?: (key: string) => boolean;
    isItemValueRupee?: (itemData: RenderingDetails) => boolean;
    isOneLiteItem?: (key: string) => boolean;
}

const Display = ({
    itemData,
    totalSavings = 0,
    discountType = "",
    isInTooltip = false,
    onItemClick,
    onClickInfoIcon,
    isOfferPack,
    planAddedRef,
    isSuperItem,
    isItemValueRupee,
    isOneLiteItem,
}: DisplayProps): ReactElement => {
    const key = itemData.key.toUpperCase();

    const isGrandTotal = key === RENDERING_DETAILS_TYPES.GRAND_TOTAL;

    const hasValueCtaText = !isEmpty(itemData?.meta?.valueCtaText);

    const handlItemClick = useCallback(() => {
        typeof onItemClick === "function" && onItemClick(itemData.key.toUpperCase());
    }, [itemData, onItemClick]);

    const isItemValueRupeeText = useMemo(() => isItemValueRupee?.(itemData), [itemData]);

    const getScreenReaderText = useMemo((): string => {
        return `${itemData.display_text} ${itemData.info_text} ${
            isItemValueRupeeText ? ACCESSIBILITY_TEXTS.RUPEE : ""
        }  ${isItemValueRupeeText ? itemData.value : ""}`;
    }, [itemData, isItemValueRupeeText]);

    return (
        <div>
            <DisplayBase $isGrandTotal={isGrandTotal} $inTooltip={isInTooltip}>
                <div style={{ position: "relative" }}>
                    <ScreenReaderOnly as="div" text={getScreenReaderText} />
                </div>
                <RowAlign $align={hasValueCtaText ? "flex-start" : "center"}>
                    <AriaHidden as="div">
                        <RowName $centerAligned={isOneLiteItem?.(key)}>
                            {/* isOfferPack is drilled down as key is same for One & Offer Bundles */}
                            {isSuperItem?.(key) && !isOfferPack ? (
                                <Icon>
                                    <OneLogoFull />
                                </Icon>
                            ) : null}
                            {isOneLiteItem?.(key) && !isOfferPack ? (
                                <IconOneLite>
                                    <OneLiteLogoFull />
                                </IconOneLite>
                            ) : null}
                            <Name itemData={itemData} onClickInfoIcon={onClickInfoIcon} />
                        </RowName>
                    </AriaHidden>
                    <RowValue ref={planAddedRef} aria-hidden={isItemValueRupeeText}>
                        <Value
                            itemKey={key}
                            itemData={itemData}
                            totalSavings={totalSavings}
                            isInTooltip={isInTooltip}
                            onItemClick={handlItemClick}
                        />
                        {hasValueCtaText && (
                            <ValueCtaText onClick={handlItemClick} data-testid={`${itemData.key}_VALUE_CTA_TEXT`}>
                                {itemData?.meta?.valueCtaText}
                            </ValueCtaText>
                        )}
                    </RowValue>
                </RowAlign>

                <Savings discountType={discountType} key={key} totalSavings={totalSavings} />
            </DisplayBase>
        </div>
    );
};

export default memo(Display);
