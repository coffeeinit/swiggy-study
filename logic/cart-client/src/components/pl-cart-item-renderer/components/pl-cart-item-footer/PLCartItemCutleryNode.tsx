import React, { memo } from "react";

// components
import CutleryOptOut from "@cart-client/components/cutlery-opt-out";

interface PLCartItemCutleryNodeProps {
    title?: string;
    isIrctcCartSession: boolean;
    showCutleryTile: boolean;
    isCutleryOpted: boolean;
    toggleCutlery: () => Promise<void>;
    cutleryRef: React.RefObject<HTMLDivElement>;
    isCartV3?: boolean;
}

const PLCartItemCutleryNode = ({
    title,
    isIrctcCartSession,
    showCutleryTile,
    isCutleryOpted,
    toggleCutlery,
    cutleryRef,
    isCartV3,
}: PLCartItemCutleryNodeProps) => {
    if (isIrctcCartSession) {
        return null;
    }

    return (
        <CutleryOptOut
            showCutleryTile={showCutleryTile}
            isCutleryOpted={isCutleryOpted}
            toggleCutlery={toggleCutlery}
            cutleryRef={cutleryRef}
            title={title}
            isCartV3={isCartV3}
        />
    );
};

export default memo(PLCartItemCutleryNode);
