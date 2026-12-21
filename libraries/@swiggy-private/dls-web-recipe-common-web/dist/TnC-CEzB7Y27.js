"use strict";var e=require("react"),l=require("@swiggy-private/dls-web-core/dist/components/Text"),a=require("styled-components");function t(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var r=t(e),o=t(a);const i=o.default.div(({theme:e,isV2:l})=>({display:"flex",flexDirection:"column",padding:l?`${e.spacing.xxLarge} ${e.spacing.medium} ${e.spacing.large}`:`36px ${e.spacing.medium} ${e.spacing.large}`,background:e.colors[e.colorMode].background_Secondary,border:l?`1.5px solid ${e.colors[e.colorMode].divider}`:`1.5px solid ${e.colors[e.colorMode].background_Secondary_Alpha}`,borderTop:"0px",borderRadius:`0 0 ${e.cornerRadius.medium} ${e.cornerRadius.medium}`,marginTop:-1*parseInt(e.spacing.medium,10)+"px"})),n=o.default.ul(({theme:e})=>({backgroundColor:"transparent",display:"flex",flexDirection:"column",alignItems:"flex-start",padding:`${e.spacing.xxSmall} 0 0 ${e.spacing.xxSmall}`,listStyleType:"none",margin:0})),d=o.default.li`
    margin-top: ${e=>e.theme.spacing.xSmall};
    display: flex;

    &::before {
        content: "•";
        color: ${e=>e.theme.colors[e.theme.colorMode].text_Med_Emphasis};
        font-size: 14px;
        margin-right: ${e=>e.theme.spacing.small};
        align-self: baseline;
    }
`;var s=e.memo(({title:e,list:a})=>r.default.createElement(i,null,r.default.createElement(l.Text,{variant:"V2.body2.neutral.bold",color:"text_High_Emphasis"},e),r.default.createElement(n,null,null==a?void 0:a.map(e=>r.default.createElement(d,null,r.default.createElement(l.Text,{variant:"V2.body2.neutral.medium",color:"text_Med_Emphasis"},e))))));exports.TnC=s;
//# sourceMappingURL=TnC-CEzB7Y27.js.map
