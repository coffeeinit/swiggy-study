"use strict";var e=require("react"),t=require("./index.es-CVBgIZoZ.js"),r=require("@swiggy-private/dls-web-core/dist/components/Image"),o=require("@swiggy-private/dls-web-core/dist/components/Text"),a=require("styled-components");function l(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=l(e),i=l(a);const d=a.css`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    appearance: none;
`,c=i.default.button`
    ${d}
    ${e=>e.theme.typography["V2.body2.neutral.medium"]}
    background: ${e=>e.theme.colors[e.theme.colorMode][e.backgroundColor]||e.theme.colors[e.theme.colorMode].background_Primary};
    border: 1px solid ${e=>e.theme.colors[e.theme.colorMode].divider};
    border-radius: ${e=>e.theme.spacing.xSmall};
    color: ${e=>e.theme.colors[e.theme.colorMode].text_Med_Emphasis};
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: ${e=>e.theme.spacing.xSmall} ${e=>e.theme.spacing.small}
        ${e=>e.theme.spacing.xSmall} ${e=>e.theme.spacing.xSmall};
`,m=i.default("div")`
    display: flex;
    justify-content: center;
    align-items: center;
    margin-right: ${e=>e.theme.spacing.xSmall};
`,s=i.default.div`
    margin-top: 1px;
`,u="16px";var g=e.memo((({onClick:e,title:a,icon:l,backgroundColor:i})=>n.default.createElement(c,{onClick:e,backgroundColor:i},n.default.createElement(m,null,!t.E(l)&&n.default.createElement(r.Image,{cloudinaryId:l,width:u,height:u})),n.default.createElement(s,null,n.default.createElement(o.Text,{color:"text_Med_Emphasis",variant:"V2.body3.neutral.medium"},a)))));exports.CookingRequest=g;
//# sourceMappingURL=CookingRequest-D05GPZbN.js.map
