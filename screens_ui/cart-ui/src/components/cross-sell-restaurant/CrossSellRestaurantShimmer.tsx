import React, { memo } from "react";

import {
    Container,
    ItemRow,
    ShimmerHeader,
    ShimmerImage,
    ShimmerIntro,
    ShimmerPrice,
    ShimmerRestaurantName,
    ShimmerTitle,
} from "./styles";

const CrossSellRestaurantShimmer = () => (
    <Container aria-hidden="true">
        <ShimmerHeader>
            <ShimmerIntro />
            <ShimmerRestaurantName />
        </ShimmerHeader>
        <ItemRow>
            <ShimmerImage />
            <ShimmerTitle />
            <ShimmerPrice />
        </ItemRow>
    </Container>
);

export default memo(CrossSellRestaurantShimmer);
