import React, { memo } from "react";

// components
import { AddCakeMessagePill, CartMessagePersonalised } from "@swiggy-private/cart-ui";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// hooks
import { usePLCakeMessage } from "@cart-client/hooks/usePLCakeMessage";

interface PLCartItemCakeNodeProps {
    cakeMessage: ReturnType<typeof usePLCakeMessage>;
    pmmBannerRef: React.RefObject<HTMLButtonElement>;
    isIrctcCartSession: boolean;
}

const PLCartItemCakeNode = ({ cakeMessage, pmmBannerRef, isIrctcCartSession }: PLCartItemCakeNodeProps) => {
    const {
        isEditState,
        handleAddCakeMessageClick,
        PMMBanner,
        cakeMessageHalfCardState,
        setCakeMessageHalfCardState,
        predefinedWordsForCakeMessage,
        maxCharactersPerCakeMessage,
        filterCakeItems,
        submitCakeMessage,
        onHalfCardImpression,
        onHalfCardClick,
        onAddCakeMessagePillImpression,
        pillText,
        onMessageHalfCardImpression,
        onMessageHalfCardClick,
    } = cakeMessage;

    const showHalfCard =
        cakeMessageHalfCardState.showSelectCakeHalfCard || cakeMessageHalfCardState.showAddCakeMessageHalfCard;

    if (isIrctcCartSession) {
        return null;
    }

    return (
        <>
            <AddCakeMessagePill
                text={pillText}
                onClick={handleAddCakeMessageClick}
                hideAnimation={!isEmpty(PMMBanner) || isEditState}
                onImpression={onAddCakeMessagePillImpression}
                isEditState={isEditState}
                pmmBannerRef={pmmBannerRef}
            />
            {showHalfCard && (
                <CartMessagePersonalised
                    filterCakeItems={filterCakeItems}
                    cakeMessageHalfCardState={cakeMessageHalfCardState}
                    setCakeMessageHalfCardState={setCakeMessageHalfCardState}
                    predefinedWordsForCakeMessage={predefinedWordsForCakeMessage}
                    maxCharactersPerCakeMessage={maxCharactersPerCakeMessage}
                    submitCakeMessage={submitCakeMessage}
                    onHalfCardImpression={onHalfCardImpression}
                    onHalfCardClick={onHalfCardClick}
                    onMessageHalfCardImpression={onMessageHalfCardImpression}
                    onMessageHalfCardClick={onMessageHalfCardClick}
                />
            )}
        </>
    );
};

export default memo(PLCartItemCakeNode);
