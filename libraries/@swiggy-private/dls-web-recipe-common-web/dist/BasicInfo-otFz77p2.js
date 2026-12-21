"use strict";var e=require("react"),t=require("./utils-Dc-5RSOs.js"),a=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("styled-components"),l=require("@swiggy-private/js-utils");function n(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var i=n(e),u=n(r);u.default.div(({theme:e})=>({display:"flex",alignItems:"center",margin:`0 ${e.spacing.medium}`}));const d=u.default(a.Text)(({theme:e})=>({margin:`0 ${e.spacing.xSmall}`})),m=u.default(a.Text)`
    text-decoration: line-through;
    margin-right: 4px;
`,o=u.default.span`
    & > *::before {
        content: "\\20B9";
        margin-right: 0.1rem;
    }
`,s=u.default.div`
    display: flex;
    align-items: center;
    width: 90%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
`;var c=i.default.memo(e=>{const{itemData:r,showPrice:n}=e,u=t.getPriceRange(r),c=t.getFinalPrice(r),f=t.getPrice(r);return i.default.createElement(s,null,i.default.createElement(a.Text,{variant:"V2.body2.neutral.regular",color:"text_Med_Emphasis","aria-hidden":!0},t.getName(r)),!l.isEmpty(u)&&n?i.default.createElement(i.default.Fragment,null,i.default.createElement(d,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular"},"•"),i.default.createElement(a.Text,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular","aria-hidden":!0},u)):i.default.createElement(i.default.Fragment,null,f>c&&n&&i.default.createElement(i.default.Fragment,null,i.default.createElement(d,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular"},"•"),i.default.createElement(o,null,i.default.createElement(m,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular"},f))),c&&n&&i.default.createElement(i.default.Fragment,null,i.default.createElement(d,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular"},"•"),i.default.createElement(o,null,i.default.createElement(a.Text,{color:"text_Med_Emphasis",variant:"V2.body2.neutral.regular"},c)))))});exports.BasicItemInfo=c;
//# sourceMappingURL=BasicInfo-otFz77p2.js.map
