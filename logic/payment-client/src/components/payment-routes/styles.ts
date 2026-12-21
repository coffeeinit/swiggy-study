import styled from "styled-components";

// Covers the whole route while the Payment Options page's lazy route loads. Positioned like the
// payment page's own layout (PaymentUILayout), so the previous screen does not show through.
// A wrapper div because CoreLayout takes `customClassName`, not `className`, so styled(CoreLayout) can't position it.
export const PaymentRouteFallbackContainer = styled.div`
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    overflow: hidden;
`;
