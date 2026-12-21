"use strict";var e=require("react"),t=require("./WidgetController/widgets/DineoutRestaurantCard/components/Carousal/index.js"),a=require("./WidgetController/widgets/DineoutRestaurantCard/components/DetailsWrapper/index.js"),i=require("styled-components"),o=require("./useEffectOnce-BDX-lJSy.js");function r(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=r(e),d=r(i);const l=d.default.a((({theme:e,isMobile:t})=>({minWidth:t?"310px":"328px",backgroundColor:"white",borderRadius:e.cornerRadius.medium,height:"fit-content",filter:"drop-shadow(0px 0px 7.905px rgba(27, 30, 36, 0.08))",border:"1px solid rgba(2, 6, 12, 0.08)",textDecoration:"none",display:"block"})));d.default.div`
    display: flex;
    gap: ${({isMobile:e,theme:t})=>e?t.cornerRadius.small:t.cornerRadius.medium};
    flex-wrap: no-wrap;
    scrollbar-width: none;
    padding-left: ${({theme:e})=>e.spacing.medium};
    padding-top: ${({isMobile:e,theme:t})=>e?t.spacing.small:t.spacing.xxLarge};
    padding-bottom: ${({theme:e})=>e.spacing.large};
    overflow-x: auto;
    overflow-y: hidden;
`;var s=n.default.memo((({restaurantInfo:e,dataTestId:i,onCardClick:r,onFavouriteClick:d,onCardView:s,isMobile:u=!0,showAdTag:c=!1})=>{var f,p,m;o.useEffectOnce((()=>{null==s||s(e)}));const g=(null===(f=null==e?void 0:e.info)||void 0===f?void 0:f.name)||(null===(p=null==e?void 0:e.cta)||void 0===p?void 0:p.text)||void 0;return n.default.createElement(l,{onClick:()=>{r(e)},isMobile:u,key:e.info.id,"data-testid":i,href:null===(m=null==e?void 0:e.cta)||void 0===m?void 0:m.link,"aria-label":g},n.default.createElement(t.default,{data:e,showFavoutiteIcon:!1,onFavouriteClickHandler:()=>{d(e)},isMobile:u,showAdTag:c}),n.default.createElement(a.default,{restaurantInfo:e,isMobile:u}))}));exports.DineoutRestaurantCard=s;
//# sourceMappingURL=RestaurantCard-CNL7LgfF.js.map
