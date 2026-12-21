"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var e=require("react"),t=require("styled-components"),a=require("@swiggy-private/dls-web-core/dist/components/Text");function r(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var l=r(e),o=r(t);const i=o.default.div(({theme:e})=>({marginTop:e.spacing.xSmall})),n=o.default(a.Text)(({theme:e})=>({paddingLeft:e.spacing.small,paddingRight:e.spacing.xSmall,paddingTop:e.spacing.xSmall,paddingBottom:e.spacing.xSmall,background:e.colors[e.colorMode].rain_Sub,borderRadius:e.cornerRadius.xSmall})),d=o.default.div`
    height: 8px;
    aspect-ratio: 2;
    mask:
        linear-gradient(#0000 calc(2px / sqrt(2)), #000 0),
        radial-gradient(2px at 50% calc(2px * sqrt(2)), #000 98%, #0000 101%);
    clip-path: polygon(50% 0, 100% 100%, 0 100%);
    background: ${e=>e.theme.colors[e.theme.colorMode].rain_Sub};
    position: relative;
    left: 18px;
    top: 0.55px;
`;var c=e.memo(({text:e})=>l.default.createElement(i,null,l.default.createElement(d,null),l.default.createElement(n,{color:"text_Med_Emphasis",variant:"V2.body3.neutral.regular"},e)));exports.default=c;
//# sourceMappingURL=index.js.map
