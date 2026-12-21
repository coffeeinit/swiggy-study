"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("styled-components"),a=require("./index-CvxMzcYU.js");function i(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=i(e),l=i(r);const s=l.default(t.Text)(({theme:e,strikeStyles:t})=>Object.assign({textDecoration:"line-through",marginRight:e.spacing.xxSmall},null!=t?t:{})),o=l.default.span`
    & > *::before {
        content: "\\20B9";
        margin-right: 0.1rem;
    }

    margin-right: ${({variant:e})=>"secondary"===e?"4px":0};
`,u=l.default.div(({theme:e})=>({display:"flex",alignItems:"center",marginRight:e.spacing.xxSmall}));var c=e.memo(function({price:e=0,finalPrice:r=e,variant:i="primary",divideByHundred:l=!0,customVariant:c,customColor:d,customStrikeVariant:m,customStrikeColor:f,strikeStyles:g}){const p=a.inRupee(e,l),y=a.inRupee(r,l),x=a.showFinalPrice(p,y),h=m||"V2.body2.neutral.regular",v=f||"text_Med_Emphasis";return n.default.createElement(u,{"aria-hidden":"true"},x&&"primary"===i&&n.default.createElement(o,null,n.default.createElement(s,{color:v,variant:h,strikeStyles:g},p)),n.default.createElement(o,{variant:i},n.default.createElement(t.Text,{color:d||"text_Med_Emphasis",variant:c||"V2.body2.neutral.regular"},y)),x&&"secondary"===i&&n.default.createElement(o,null,n.default.createElement(s,{color:v,variant:h,strikeStyles:g},p)))});exports.PriceV4=c;
//# sourceMappingURL=PriceV4-BimuEWor.js.map
