"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Checkbox"),i=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("styled-components");function o(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=o(e),a=o(r);const l=a.default.div`
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
`,s=a.default.button((({theme:e,selected:t})=>({width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:"0px 2px 8px 0px rgba(0, 0, 0, 0.10)",height:"fit-content",marginBottom:e.spacing.large,padding:e.spacing.medium,borderRadius:e.spacing.large,border:`2px solid ${e.colors[e.colorMode][t?"swiggy_One":"text_inverse_Highest_Emphasis"]}`,background:e.colors[e.colorMode].text_inverse_Highest_Emphasis,position:"relative"}))),d=a.default.div`
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: left;
`,c=a.default.div((({theme:e})=>({display:"flex",alignItems:"center",padding:`${e.spacing.small} 0`}))),p=a.default(i.Text)`
    text-transform: uppercase;
`,u=a.default(i.Text)((({theme:e})=>({paddingRight:e.spacing.xSmall}))),g=a.default(i.Text)((({theme:e})=>({paddingRight:e.spacing.xSmall,textDecoration:"line-through",color:e.colors[e.colorMode].text_Low_Emphasis}))),x=a.default.div`
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    align-items: center;
`;a.default(t.Checkbox)((({theme:e})=>({borderRadius:e.cornerRadius.rounded,margin:"auto"})));const f=a.default.button((({theme:e})=>({borderRadius:e.cornerRadius.rounded,background:"transparent",border:"none"}))),m=a.default.div((({theme:e,backgroundColor:t,textColor:i})=>({position:"absolute",top:"-2px",right:e.spacing.large,width:"fit-content",borderRadius:`0 0 ${e.spacing.small} ${e.spacing.small}`,background:t||"linear-gradient(279deg, #F15B6B 3.35%, #F15B6A 39%, #F15C42 66.55%, #F89A4B 91.53%)",color:i||e.colors[e.colorMode].background_Primary,padding:`${e.spacing.xxSmall} ${e.spacing.xSmall}`})));var h=n.default.memo((function({selected:e}){return n.default.createElement(f,null,e&&n.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",width:"24",height:"24",viewBox:"0 0 24 24",fill:"none"},n.default.createElement("circle",{cx:"12",cy:"12",r:"12",fill:"#F15C43"}),n.default.createElement("path",{d:"M6.5 13L10 16.5L18 8",stroke:"white",strokeWidth:"2.5",strokeLinecap:"round",strokeLinejoin:"round"})),!e&&n.default.createElement("svg",{xmlns:"http://www.w3.org/2000/svg",width:"24",height:"24",viewBox:"0 0 24 24",fill:"none"},n.default.createElement("circle",{cx:"12",cy:"12",r:"11",fill:"white",stroke:"#F0F0F5",strokeWidth:"2"})))}));exports.CheckBoxContainer=x,exports.DurationText=p,exports.OriginalPriceText=g,exports.PlanCardTagContainer=m,exports.PlanDetailContainer=d,exports.PlanListContainer=l,exports.PricingContainer=c,exports.Select=h,exports.SellingPriceText=u,exports.StyledPlanCard=s;
//# sourceMappingURL=index-D99LnUUZ.js.map
