"use strict";var e=require("react"),t=require("./index.es-CVBgIZoZ.js"),a=require("./AppCard-DNxmcKpj.js"),r=require("./constants-tHMWOt3E.js"),s=require("styled-components"),i=require("./useEffectOnce-BDX-lJSy.js"),l=require("./WidgetController/widgets/AppCards/type.js"),c=require("./WidgetControllerContext-B2xWjpQh.js");function n(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var o=n(e),u=n(s);const d=u.default.div((({theme:e})=>({display:"grid",gap:e.spacing.xSmall,gridTemplateColumns:"auto auto auto auto auto",rowGap:e.spacing.large,margin:`${e.spacing.large} 0 0 0`}))),p=u.default.div`
    &::-webkit-scrollbar {
        display: none;
    }
    display: flex;
    overflow-x: scroll;
    overflow-y: hidden;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    margin-top: ${e=>e.theme.spacing.medium};
    margin-bottom: ${e=>e.theme.spacing.medium};
    padding-left: ${e=>e.theme.spacing.medium};
`;var m=o.default.memo((({cards:t,size:s,clickHandler:l})=>{const[c,n]=e.useState([]);return i.useEffectOnce((()=>{const e=t.slice(0,9);e.push(Object.assign(Object.assign({},r.LOT_MORE_CARD),{clickHandler:l})),n(e)})),o.default.createElement(d,null,c.map((e=>o.default.createElement(a.AppCard,{app:e,size:s,key:e.name}))))}));var f=o.default.memo((({cards:e,size:t})=>o.default.createElement(p,null,e.map((e=>o.default.createElement(a.AppCard,{app:e,size:t,key:e.name}))))));var g=o.default.memo((({listType:r,cards:s=[],dataSource:i,apps:n,size:u=l.CardSize.SMALL,popularApps:d,lotMoreClickAction:p,analytics:g})=>{const{clickAnalytics:E,impressionAnalytics:C,sdk:y}=e.useContext(c.WidgetControllerContext);e.useEffect((()=>{t.E(g)||t.E(g.impressionObjectName)||t.E(C)||C({action:g.impressionObjectName,category:g.screenName,context:a.getContext(n,s)})}),[C,g,n,s]);const b=e.useCallback((()=>{y&&p&&(t.E(g)||t.E(g.clickObjectName)||t.E(E)||E({action:g.clickObjectName,category:g.screenName,label:g.objectValue}),y[p.name](p.params))}),[g,E,p,y]),j=e.useMemo((()=>{let e=i===l.DataSource.APPS?[]:[...s];if(i===l.DataSource.APPS&&!t.E(d))if(t.E(n))e=[...d];else{const t=new Set(n),[r,s]=a.partition(d,(e=>t.has(e.name)));e=[...r,...s]}return e}),[n,s,i,d]);return r===l.ListType.GRID?o.default.createElement(m,{cards:j,size:u,clickHandler:b}):o.default.createElement(f,{cards:j,size:u})}));exports.AppCardsWidget=g;
//# sourceMappingURL=AppCards-BB4gESF6.js.map
