"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Portal"),a=require("styled-components");function o(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var i=o(e),r=o(a);const l=(e,t)=>{const a=(e=>document.querySelector(e))(e);if(t){if(null==a)throw new ReferenceError("Invalid element selector was provided: "+e);a.style.overflow="hidden"}else a&&(a.style.overflow="")};var n=e.memo(({selector:t="body",children:a})=>(e.useEffect(()=>(l(t,!0),()=>l(t,!1)),[t]),a));const d="700px",c=r.default.div(({theme:e})=>({position:"fixed",left:0,bottom:0,right:0,zIndex:e.elevation[e.colorMode].halfcards_And_Popups.zIndex,background:e.colors[e.colorMode].background_Primary,borderRadius:`${e.cornerRadius.medium} ${e.cornerRadius.medium} 0 0`,paddingBottom:`calc(var(--sab, 0px) + ${e.spacing.medium})`,"@supports (-webkit-touch-callout: none)":{"@supports (padding-bottom: env(safe-area-inset-bottom))":{paddingBottom:`calc(max(env(safe-area-inset-bottom) - ${e.spacing.xSmall}, ${e.spacing.medium}))`}},"@media (min-width: 1024px)":{left:"50%",right:"auto",maxWidth:d,width:"100%",marginLeft:`calc(-${d} / 2)`}})),s=r.default.div`
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 100%;
    z-index: ${399};
    backface-visibility: hidden;
    opacity: ${({$visible:e})=>e?.6:0};
    transition: opacity ${.25}s ease-out;
    will-change: opacity;
    background: ${"#282c3f"};
`;var u=e.memo(function({visible:e=!0,onClick:t,dataTestId:a}){return i.default.createElement(s,{$visible:e,onClick:t,"data-testid":a})});const m=({selector:t="div#root"}={})=>{const a=e.useMemo(()=>(e=>document.querySelector(e))(t),[t]),o=e.useCallback((e,t)=>{t?null==e||e.setAttribute("aria-hidden","true"):null==e||e.removeAttribute("aria-hidden")},[]);e.useEffect(()=>(o(a,!0),()=>o(a,!1)),[a,o])};exports.HalfCardHOC=function(a){return e.memo(e=>(m(),i.default.createElement(t.Portal,null,i.default.createElement(n,null,i.default.createElement(i.default.Fragment,null,i.default.createElement(c,null,i.default.createElement(a,Object.assign({},e))),i.default.createElement(u,{dataTestId:"half-card-hoc-overlay"}))))))};
//# sourceMappingURL=HalfCardHOC-KWy_5l4X.js.map
