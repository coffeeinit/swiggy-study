import React, { memo } from "react";

// components
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";

// helpers
import { isEmpty } from "@swiggy-private/js-utils";

// test-ids
import { PL_CART_ITEM_TEST_IDS } from "@swiggy-private/cart-test-ids";

// constants
import { VARIANTS } from "@swiggy-private/super-ui";

import { MEMBERSHIP_LOGO_SIZE } from "./constants";
import {
    AnimatedTemplateTitle,
    NameIcon,
    NameRow,
    TemplateTitle,
    TemplateTitleBlock,
    TitleBorderLine,
    TitleText,
} from "./styles";
import { buildTemplateTitle, hasLegacyTitlePlaceholders } from "./templateTitle";
import { NudgeNameRowProps } from "./type";

const NudgeNameRow = ({ name, planDetails, inlineActions }: NudgeNameRowProps) => {
    if (isEmpty(name)) {
        return null;
    }

    const logoToken = name?.find((item) => item.type === "icon" && !isEmpty(item.icon));
    const templateLogo = logoToken?.type === "icon" ? logoToken.icon : "";

    const rendersTemplateTitle =
        !isEmpty(planDetails) &&
        (name ?? []).some((item) => item.type === "text" && hasLegacyTitlePlaceholders(item.text));

    return (
        <NameRow $inlineActions={inlineActions}>
            {name?.map((item, index) => {
                if (item.type === "icon") {
                    if (rendersTemplateTitle || isEmpty(item.icon)) {
                        return null;
                    }

                    return (
                        <NameIcon
                            key={`${item.icon}-${index}`}
                            style={item.properties?.style}
                            data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.LOGO}
                        >
                            <Image
                                cloudinaryId={item.icon}
                                width={String(item.properties?.style?.width ?? MEMBERSHIP_LOGO_SIZE)}
                                height={String(item.properties?.style?.height ?? MEMBERSHIP_LOGO_SIZE)}
                                fit="initial"
                            />
                        </NameIcon>
                    );
                }

                if (item.type === "text" && !isEmpty(item.text)) {
                    if (planDetails && !isEmpty(planDetails) && hasLegacyTitlePlaceholders(item.text)) {
                        const templateTitle = buildTemplateTitle(item.text, templateLogo, planDetails);

                        if (templateTitle) {
                            const TemplateWrapper = templateTitle.isAnimated ? AnimatedTemplateTitle : TemplateTitle;

                            return (
                                <TemplateTitleBlock
                                    key={`${item.text}-${index}`}
                                    style={item.properties?.style}
                                    data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.TITLE}
                                >
                                    <TemplateWrapper>{templateTitle.node}</TemplateWrapper>
                                    {templateTitle.variant === VARIANTS.V1 && (
                                        <TitleBorderLine
                                            data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.TITLE_BORDER}
                                        />
                                    )}
                                </TemplateTitleBlock>
                            );
                        }
                    }

                    if (item.properties?.dls) {
                        return (
                            <TitleText
                                key={`${item.text}-${index}`}
                                variant={item.properties.dls.textVariant}
                                color={item.properties.dls.textColor}
                                style={item.properties.style}
                                data-testid={PL_CART_ITEM_TEST_IDS.MEMBERSHIP_NUDGE.TITLE}
                            >
                                {item.text}
                            </TitleText>
                        );
                    }
                }

                return null;
            })}
        </NameRow>
    );
};

export default memo(NudgeNameRow);
