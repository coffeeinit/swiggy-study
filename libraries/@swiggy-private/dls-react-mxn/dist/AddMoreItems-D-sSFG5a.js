"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("@swiggy-private/dls-web-icons/dist/GenericIconWeb"),a=require("@swiggy-private/dls-web-icons/dist/web/generic/plus/12"),o=require("styled-components");function i(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=i(e),l=i(a),s=i(o);const d=o.css`
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    text-align: left;
    appearance: none;
`,c=s.default.button`
    ${d}
    ${e=>e.theme.typography["V2.body2.neutral.medium"]}
    background: ${e=>e.theme.colors[e.theme.colorMode].background_Primary};
    border: 1px solid ${e=>e.theme.colors[e.theme.colorMode].divider};
    border-radius: ${e=>e.theme.spacing.xSmall};
    color: ${e=>e.theme.colors[e.theme.colorMode].text_Med_Emphasis};
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: ${e=>e.theme.spacing.xSmall} ${e=>e.theme.spacing.small}
        ${e=>e.theme.spacing.xSmall} ${e=>e.theme.spacing.xSmall};
`,m=s.default("span")`
    margin-right: 6px;
    margin-bottom: ${e=>e.theme.spacing.xxxSmall};
    position: relative;
`,p=s.default.div`
    margin-top: 1px;
`;var u=e.memo((({onClick:e})=>n.default.createElement(c,{onClick:e},n.default.createElement(m,{as:"span"},n.default.createElement(r.GenericIcon,{Icon:l.default,strokeColor:"text_Med_Emphasis",fillColor:"text_Med_Emphasis"})),n.default.createElement(p,null,n.default.createElement(t.Text,{color:"text_Med_Emphasis",variant:"V2.body3.neutral.medium"},"Add items")))));exports.AddMoreItems=u;
//# sourceMappingURL=AddMoreItems-D-sSFG5a.js.map
