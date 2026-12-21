"use strict";var e=require("../Text/index.js"),t=require("@swiggy-private/dls-web-theme/dist/components/ThemeProvider"),s=require("@swiggy-private/js-utils"),i=require("react"),a=require("styled-components");function r(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}require("../../_tslib-DHCWbqcQ.js");var n=r(i),l=r(a);const o=a.keyframes`
  0% {
    transform: translateY(16px);
    visibility: hidden;
  }
  1% {
    transform: translateY(16px);
    visibility: visible;
  }

  100% {
    transform: translateY(0);
    visibility: visible;
  }
`,m=a.css([""," 112ms ease-out forwards;"],o),d=a.keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.95);
  }

  100% {
    transform: scale(1);
  }
`,u=a.css([""," 200ms ease-in-out forwards;"],d),c=a.keyframes`
  0% {
    transform: translateY(0);
    visibility: visible;
  }
  99% {
    transform: translateY(16px);
    visibility: visible;
  }

  100% {
    transform: translateY(16px);
    visibility: hidden;
  }
`,f=a.css([""," 100ms ease-in forwards;"],c),v=l.default.div`
    background: ${({theme:e,background:t="background_Secondary"})=>e.colors[e.colorMode][t]};
    border-radius: ${({theme:e})=>e.cornerRadius.medium};
    padding: ${({theme:e})=>e.spacing.small}
        ${({theme:e,hasAssets:t})=>t?e.spacing.small:e.spacing.medium};
    position: absolute;
    visibility: ${({visible:e})=>e?"visible":"hidden"};
    animation: ${({visible:e})=>e?m:f};
`,g=l.default.div`
    display: flex;
    align-items: center;
    &:active {
        animation: ${u};
    }
`,b=l.default.div(({theme:e})=>({marginRight:e.spacing.small})),h=l.default.div(({theme:e})=>({marginLeft:e.spacing.small}));var p=n.default.memo(({altText:r,message:l,leftAsset:o,rightAsset:m,background:d,show:u,autoDismiss:c,onDismiss:f=()=>{},onClick:p,containerClass:y})=>{const E=a.useTheme(),[x,k]=i.useState(u),T=i.useRef(),w=s.isEmpty(r)?l:r,$=i.useRef(null);var q;return q=$,i.useEffect(()=>{function e(e){q.current&&!q.current.contains(e.target)&&(k(!1),f())}return document.addEventListener("mousedown",e),()=>{document.removeEventListener("mousedown",e)}},[q]),i.useEffect(()=>{k(u),u||clearTimeout(T.current)},[u]),i.useEffect(()=>(c&&u&&(T.current=setTimeout(()=>{k(!1),f()},4e3)),()=>{T.current&&clearTimeout(T.current)}),[c,f,u]),n.default.createElement(t.ThemeProvider,{theme:E,colorMode:"dark",design_language:E.designLanguage},n.default.createElement(v,{"aria-label":w,background:d,hasAssets:!s.isEmpty(o)||!s.isEmpty(m),visible:x,ref:$,onClick:p,className:y,"data-testid":"toast-container"},n.default.createElement(g,null,!s.isEmpty(o)&&n.default.createElement(b,{"aria-hidden":!0},o),n.default.createElement(e.Text,{maxLines:2,variant:"V2.body3.neutral.medium",color:"text_Highest_Emphasis","data-testid":"toast-message","aria-hidden":!0},l),!s.isEmpty(m)&&n.default.createElement(h,{"aria-hidden":!0},m))))});exports.Toast=p;
//# sourceMappingURL=index.js.map
