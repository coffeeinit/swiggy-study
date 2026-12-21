// deps
import React, { memo } from "react";

// internal deps
import { SavingsUIRenderer } from "@swiggy-private/cart-ui";
import { useSavingsSectionRenderer, SavingsSectionProps } from "@cart-client/hooks/useSavingsSectionRenderer";

const SavingsSectionRenderer = (props: SavingsSectionProps) => {
    const { savingsLineItems, removePlanMessage, footerStrip } = useSavingsSectionRenderer(props);

    return (
        <SavingsUIRenderer
            renderingData={savingsLineItems}
            removePlanMessage={removePlanMessage}
            hideSectionTitle={props?.hideSectionTitle}
            footerStrip={footerStrip}
            isCartV3={props.isCartV3}
        />
    );
};

export default memo(SavingsSectionRenderer);
