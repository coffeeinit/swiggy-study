"use strict";var e=require("react"),t=require("@swiggy-private/js-utils"),r=require("./components/SwiggyOne/constants/index.js"),i=require("styled-components"),a=require("@swiggy-private/dls-web-core/dist/components/Text"),s=require("./styles-D7uANamx.js");function m(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var l=m(e),o=m(i);const n=o.default.div`
    display: inline-block;
    background-color: ${e=>e.theme.colors[e.theme.colorMode].negative_Sub};
    padding: ${e=>`${e.theme.spacing.xxSmall} ${e.theme.spacing.small}`};
    border-radius: ${e=>e.theme.cornerRadius.small};
    ${s.Shimmer};
`,d=o.default(a.Text)(({theme:e})=>({color:e.colors[e.colorMode].negative}));var u=l.default.memo(({title:e})=>t.isEmpty(e)?null:l.default.createElement(n,{"data-testid":r.WIDGET_DATA_TEST_IDS.HEADER_COMMS_CONTAINER,shimmerName:"headerTagShimmer",shimmerDuration:1.5,shimmerStart:"-10%",shimmerEnd:"94%",shimmerHeight:"20px",shimmerOpacity:.45,shimmerBlur:"4px"},l.default.createElement(d,{variant:"V2.overline.neutral.bold","data-testid":r.WIDGET_DATA_TEST_IDS.HEADER_COMMS_TEXT},e)));exports.HeaderTag=u;
//# sourceMappingURL=HeaderTag-DILr_A-z.js.map
