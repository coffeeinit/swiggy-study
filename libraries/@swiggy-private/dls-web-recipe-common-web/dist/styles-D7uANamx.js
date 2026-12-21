"use strict";var e=require("styled-components");function r(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}const i=r(e).default.div(e=>({width:"100%",overflow:"hidden",boxSizing:"border-box",boxShadow:e.boxShadow||"none",borderRadius:e.theme.cornerRadius.medium})),o=e.css`
    position: relative;
    overflow: hidden;

    &:after {
        content: "";
        position: absolute;
        top: 0;
        width: ${e=>e.shimmerWidth||"10px"};
        height: ${e=>e.shimmerHeight||"100px"};
        opacity: ${e=>e.shimmerOpacity||.7};
        transform: skewX(-40deg);
        background-color: ${e=>e.shimmerColor||e.theme.colors[e.theme.colorMode].background_Primary};
        animation: ${e=>`${e.shimmerName||"shimmer"} ${e.shimmerDuration||1}s infinite`};
        will-change: left;
        filter: blur(${e=>e.shimmerBlur||"0"});
    }

    @keyframes ${e=>e.shimmerName||"shimmer"} {
        0% {
            left: ${e=>e.shimmerStart||0};
        }
        66%,
        100% {
            left: ${e=>e.shimmerEnd||"100%"};
        }
    }
`;exports.Container=i,exports.Shimmer=o;
//# sourceMappingURL=styles-D7uANamx.js.map
