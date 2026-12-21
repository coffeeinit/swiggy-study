import React, { memo } from "react";
import { Image } from "@swiggy-private/dls-web-core/dist/components/Image";
import { BannerContainer } from "./style";

interface ToingFooterBannerProps {
    lootDealPreOrderRtbBanner: string;
}

const ToingFooterBanner: React.FC<ToingFooterBannerProps> = ({ lootDealPreOrderRtbBanner }) => {
    return (
        <BannerContainer>
            <Image cloudinaryId={lootDealPreOrderRtbBanner} alt="Toing Footer Banner" />
        </BannerContainer>
    );
};

export default memo(ToingFooterBanner);
