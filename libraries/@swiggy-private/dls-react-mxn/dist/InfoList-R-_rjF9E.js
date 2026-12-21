"use strict";var e=require("react"),t=require("./index.es-CVBgIZoZ.js"),i=require("@swiggy-private/dls-web-core/dist/components/Text"),a=require("@swiggy-private/dls-web-icons/dist/GenericIconWeb"),l=require("@swiggy-private/dls-web-icons/dist/web/generic/chevronDown/16"),n=require("styled-components"),r=require("./DeviceContext-1WlwRjZF.js"),o=require("./WidgetControllerContext-B2xWjpQh.js");function s(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var c=s(e),d=s(l),u=s(n);const m="Show More",g="interlinking_infolist",f=u.default.div((({$customStyle:e})=>Object.assign({width:"100%"},e))),b=u.default.div((({theme:e,isMobile:t})=>({display:"flex",flexWrap:"wrap",marginTop:e.spacing.small,gap:t?e.spacing.xSmall:e.spacing.medium}))),x=u.default.a`
    display: flex;
    justify-content: center;
    padding: ${({theme:e})=>e.spacing.medium};
    box-sizing: border-box;
    border: ${({theme:e})=>`1.5px solid ${e.colors.light.divider}`};
    border-radius: ${({theme:e})=>e.spacing.small};
    height: auto;
    text-decoration: none;
    cursor: pointer;
    width: ${({isMobile:e,theme:t})=>e?`calc(50% - ${t.spacing.xxSmall})`:`calc(25% - ${t.spacing.xxLarge})`};

    > div {
        display: flex;
        align-items: center;
    }
`,p=u.default.a`
    display: flex;
    justify-content: center;
    padding: ${({theme:e})=>e.spacing.medium};
    gap: ${({theme:e})=>e.spacing.xSmall};
    align-items: center;
    box-sizing: border-box;
    border: ${({theme:e})=>`1.5px solid ${e.colors.light.divider}`};
    border-radius: ${({theme:e})=>e.spacing.small};
    height: auto;
    text-decoration: none;
    cursor: pointer;
    width: ${({isMobile:e,theme:t})=>e?"100%":`calc(25% - ${t.spacing.xxLarge})`};
`,h=({title:l,categories:n,mwebMaxItems:s,dwebMaxItems:u,analytics:h,onInfoListItemClick:y,onShowMoreInfoListClick:E,customStyle:v})=>{const{impressionAnalytics:k,clickAnalytics:w}=e.useContext(o.WidgetControllerContext),{isMobile:C}=e.useContext(r.DeviceContext),[M,$]=e.useState([]),[I,S]=e.useState(!1);e.useEffect((()=>{t.E(h)||t.E(h.impressionObjectName)||t.E(k)||k({action:h.impressionObjectName,category:h.screenName,label:h.objectValue,context:h.context})}),[h,k]),e.useEffect((()=>{if(n){const e=C?s||6:u||11;$(n.slice(0,e)),S(n.length>e)}}),[n,C,u,s]);const j=e.useCallback((()=>{E(),$(n),S(!1)}),[E,n]);return c.default.createElement(c.default.Fragment,null,c.default.createElement(f,{isMobile:C,$customStyle:v,"data-testid":g},c.default.createElement(i.Text,{as:"h2",clearDefaultMargin:!0,variant:C?"V2.subheading1.neutral.black":"V2.heading1.neutral.bold",color:"text_Highest_Emphasis"},l),c.default.createElement(b,{isMobile:C},null==M?void 0:M.map((e=>c.default.createElement(x,{onClick:()=>{var i;y(i=e),t.E(h)||t.E(h.clickObjectName)||t.E(w)||w({action:h.clickObjectName,category:h.screenName,label:i.text,context:i})},key:e.link,href:e.link,isMobile:C},c.default.createElement(i.Text,{textAlign:"center",variant:C?"V2.body3.neutral.regular":"V2.body2.neutral.medium",color:"text_High_Emphasis"},e.text)))),I&&c.default.createElement(p,{onClick:j,isMobile:C},c.default.createElement(i.Text,{as:"h4",clearDefaultMargin:!0,variant:"V2.body2.neutral.bold",color:"primary"},m),c.default.createElement(a.GenericIcon,{fillColor:"primary",Icon:d.default})))))};var y=c.default.memo((({banners:e,analytics:i,onInfoListItemClick:a,onShowMoreInfoListClick:l,customStyle:n})=>{if(t.E(e))return null;const r=e.map((e=>c.default.createElement(c.default.Fragment,null,c.default.createElement(h,Object.assign({key:e.id},e,{analytics:i,onInfoListItemClick:a,onShowMoreInfoListClick:l,customStyle:n})))));return c.default.createElement(c.default.Fragment,null,r)}));exports.InfoList=y;
//# sourceMappingURL=InfoList-R-_rjF9E.js.map
