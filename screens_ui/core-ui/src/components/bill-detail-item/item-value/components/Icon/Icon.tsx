import { getCloudinaryUrl } from "@core-ui/helpers/Image";

import React, { memo, ReactElement } from "react";

import { DisplayValueIcon } from "../../../styles";

export const META_ICON_WIDTH = 16;

const Icon = ({ icon }: { icon?: string }): ReactElement | null => {
    if (!icon) return null;

    return (
        <DisplayValueIcon>
            <img crossOrigin="anonymous" src={getCloudinaryUrl(icon)} width={META_ICON_WIDTH} alt="Show Value" />
        </DisplayValueIcon>
    );
};

export default memo(Icon);
