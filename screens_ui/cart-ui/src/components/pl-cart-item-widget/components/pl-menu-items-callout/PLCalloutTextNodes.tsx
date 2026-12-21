import React, { memo } from "react";

import { PLMembershipTextNode } from "@swiggy-private/cart-types";
import { isEmpty } from "@swiggy-private/js-utils";
import { IColors, ITypography } from "@swiggy-private/dls-web-common/dist/components/types";
import { Text } from "@swiggy-private/dls-web-core/dist/components/Text";
import { replaceText } from "@swiggy-private/core-ui";

import { InlineText } from "./styles";

interface PLCalloutTextNodesProps {
    nodes?: PLMembershipTextNode[];
    defaultVariant?: keyof ITypography;
    defaultColor?: keyof IColors;
    dataTestId?: string;
    inline?: boolean;
}

const PLCalloutTextNodes = ({
    nodes,
    defaultVariant = "V2.body3.neutral.medium",
    defaultColor = "text_Med_Emphasis",
    dataTestId,
    inline = false,
}: PLCalloutTextNodesProps) => {
    if (isEmpty(nodes)) {
        return null;
    }

    return (
        <>
            {nodes.map((node, index) => {
                if (node.type !== "text" || isEmpty(node.text)) {
                    return null;
                }

                const TextComponent = inline ? InlineText : Text;

                return (
                    <TextComponent
                        key={`${node.text}-${index}`}
                        variant={node.properties?.dls?.textVariant ?? defaultVariant}
                        color={node.properties?.dls?.textColor ?? defaultColor}
                        style={node.properties?.style}
                        data-testid={dataTestId}
                    >
                        {replaceText(node.text)}
                    </TextComponent>
                );
            })}
        </>
    );
};

export default memo(PLCalloutTextNodes);
