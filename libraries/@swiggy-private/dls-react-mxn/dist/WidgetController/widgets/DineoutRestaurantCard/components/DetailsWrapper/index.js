"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var e=require("react"),l=require("../../../../../index.es-CVBgIZoZ.js"),t=require("@swiggy-private/dls-web-core/dist/components/Image"),a=require("@swiggy-private/dls-web-core/dist/components/Text"),i=require("styled-components"),n=require("../../../../../constants-DZdgxOHl.js");function o(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var r=o(e),d=o(i);const u=d.default.div`
    padding: ${({isMobile:e})=>e?"6px 12px 12px 12px":"8px 12px 12px 12px"};
`,s=d.default.div`
    display: flex;
    justify-content: space-between;
    gap: ${({theme:e})=>e.spacing.medium};
    margin-top: ${({theme:e})=>e.spacing.xxSmall};
`,f=d.default.div`
    display: flex;
    gap: ${({theme:e})=>e.spacing.xxSmall};
    margin-top: 10px;
    margin-right: ${({theme:e})=>`-${e.spacing.small}`};
    overflow: scroll;
    scrollbar-width: none;
`,c=d.default.div`
    display: flex;
    padding: ${({theme:e})=>`${e.spacing.xxxSmall} ${e.spacing.xSmall}`};
    align-items: center;
    gap: ${({theme:e})=>e.spacing.xxxSmall};
    border-radius: ${({theme:e})=>e.spacing.small};
    background: var(--Light-Button-Background-Tertiary---Low, #f0f0f5);
    svg {
        width: ${({theme:e})=>e.spacing.small};
        height: ${({theme:e})=>e.spacing.small};
    }
`,m=d.default(a.Text)`
    white-space: nowrap;
`,v=d.default.div`
    border-radius: ${({theme:e})=>e.spacing.xSmall};
    background: #1ba672;
    height: ${({isMobile:e})=>e?"28px":"36px"};
    margin-top: ${({isMobile:e,theme:l})=>e?"10px":l.spacing.small};
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 ${({theme:e})=>e.spacing.xSmall};
`,g=d.default.div`
    display: flex;
    gap: ${({theme:e})=>e.spacing.xxSmall};
    align-items: center;
`,p=d.default.div`
    display: flex;
    align-items: center;
    height: ${({isMobile:e})=>e?"28px":"36px"};
    border-radius: ${({theme:e})=>e.spacing.xSmall};
    background: var(--Light-Comms-Positive-Sub, #c8f9e5);
    margin-top: ${({isMobile:e,theme:l})=>e?"10px":l.spacing.small};
    padding-left: ${({theme:e})=>e.spacing.xSmall};
`,x=d.default.div`
    padding-top: ${({isMobile:e,theme:l})=>e?"10px":l.spacing.small};
`;var h=r.default.memo((({restaurantInfo:e,isMobile:i=!0})=>{var o,d,h,E,b,M,y,$,I,_,S,V;const{info:w}=e,L=(e=>{var l,t,a,i,n,o;return{title:(null===(a=null===(t=null===(l=null==e?void 0:e.info)||void 0===l?void 0:l.offerInfoV3)||void 0===t?void 0:t.vendorOffer)||void 0===a?void 0:a.title)||"",subtitle:(null===(o=null===(n=null===(i=null==e?void 0:e.info)||void 0===i?void 0:i.offerInfoV3)||void 0===n?void 0:n.vendorOffer)||void 0===o?void 0:o.subtitle)||""}})(e);return r.default.createElement(u,{isMobile:i},r.default.createElement(s,null,r.default.createElement(a.Text,{variant:"V2.body3.neutral.regular",color:"text_Med_Emphasis",maxLines:1,asElement:"h4",clearDefaultMargin:!0},null===(o=null==w?void 0:w.cuisines)||void 0===o?void 0:o.map(((l,t)=>{const a=t===e.info.cuisines.length-1;return r.default.createElement(r.default.Fragment,{key:l},l,!a&&r.default.createElement("span",null," • "))}))),r.default.createElement(m,{variant:"V2.body3.neutral.regular",color:"text_Med_Emphasis",asElement:"h4",clearDefaultMargin:!0},(null==w?void 0:w.costForTwo)||"")),r.default.createElement(s,null,r.default.createElement(a.Text,{variant:"V2.body3.neutral.regular",color:"text_Med_Emphasis",maxLines:1,asElement:"h4",clearDefaultMargin:!0},(null===(d=null==w?void 0:w.locationInfo)||void 0===d?void 0:d.formattedAddress)||""),r.default.createElement(m,{variant:"V2.body3.neutral.regular",color:"text_Med_Emphasis",asElement:"h4",clearDefaultMargin:!0},(null===(h=null==w?void 0:w.locationInfo)||void 0===h?void 0:h.distanceString)||"")),(null===(E=null==w?void 0:w.vendorHighlights)||void 0===E?void 0:E.length)&&r.default.createElement(f,{isMobile:i},w.vendorHighlights.map(((e,a)=>{var i;return r.default.createElement(c,{key:a},r.default.createElement(t.Image,{src:l.H(null===(i=e.logo)||void 0===i?void 0:i.logo),alt:null==e?void 0:e.title,height:n.IMAGE_SIZE.SMALL,width:n.IMAGE_SIZE.SMALL}),r.default.createElement(m,{variant:"V2.body3.neutral.regular",color:"text_Med_Emphasis",asElement:"h4",clearDefaultMargin:!0},e.title))}))),(null===(b=null==w?void 0:w.offerInfoV3)||void 0===b?void 0:b.vendorOffer)&&r.default.createElement(v,{isMobile:i},r.default.createElement(g,{isMobile:i},r.default.createElement(t.Image,{src:l.H(w.offerInfoV3.offerLogo.logo),height:n.IMAGE_SIZE.MEDIUM,width:n.IMAGE_SIZE.LARGE,alt:"offer_icon",fit:"contain"}),r.default.createElement(a.Text,{variant:"V2.body2.neutral.bold",color:"background_Primary",asElement:"h5",clearDefaultMargin:!0},`${L.title} ${L.subtitle}`)),r.default.createElement(a.Text,{variant:"V2.body3.neutral.bold",color:"background_Primary",asElement:"h5",clearDefaultMargin:!0},(null===(y=null===(M=null==w?void 0:w.offerInfoV3)||void 0===M?void 0:M.vendorOffer)||void 0===y?void 0:y.subtext)||"")),(null===($=null==w?void 0:w.customerOffer)||void 0===$?void 0:$.infos)&&(null===(_=null===(I=null==w?void 0:w.customerOffer)||void 0===I?void 0:I.infos)||void 0===_?void 0:_.length)>0&&r.default.createElement(p,{isMobile:i},r.default.createElement(a.Text,{variant:"V2.body1.neutral.regular",color:"positive",asElement:"h5",clearDefaultMargin:!0},(null===(S=w.customerOffer.infos[0])||void 0===S?void 0:S.description)||"")),(null===(V=null==w?void 0:w.offerInfoV3)||void 0===V?void 0:V.couponOffer)&&r.default.createElement(x,{isMobile:i},r.default.createElement(a.Text,{variant:"V2.body3.neutral.regular",color:"primary_Accent",asElement:"h5",clearDefaultMargin:!0},w.offerInfoV3.couponOffer.title||"")))}));exports.default=h;
//# sourceMappingURL=index.js.map
