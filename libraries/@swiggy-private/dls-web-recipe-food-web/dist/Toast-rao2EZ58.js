"use strict";var e=require("@swiggy-private/dls-web-core/dist/components/Text"),t=require("@swiggy-private/dls-web-theme/dist/components/ThemeProvider"),i=require("@swiggy-private/js-utils"),s=require("react"),a=require("styled-components");function r(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=r(s),o=r(a);const l=a.keyframes`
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
`,d=a.css([""," 112ms ease-out forwards;"],l),m=a.keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(0.95);
  }

  100% {
    transform: scale(1);
  }
`,c=a.css([""," 200ms ease-in-out forwards;"],m),u=a.keyframes`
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
`,f=a.css([""," 100ms ease-in forwards;"],u),v=o.default.div`
    background: ${({theme:e,background:t})=>((e,t="background_Secondary")=>"none"===t?"none":e.colors[e.colorMode][t])(e,t)};
    border-radius: ${({theme:e})=>e.cornerRadius.medium};
    padding: ${({theme:e})=>e.spacing.small}
        ${({theme:e,hasAssets:t})=>t?e.spacing.small:e.spacing.medium};
    position: absolute;
    visibility: ${({visible:e})=>e?"visible":"hidden"};
    animation: ${({visible:e})=>e?d:f};
`,b=o.default.div`
    display: flex;
    align-items: center;

    &:active {
        animation: ${({disableClickAnimation:e})=>e?"none":c};
    }
`,g=o.default.div(({theme:e})=>({marginRight:e.spacing.small})),p=o.default.div(({theme:e})=>({marginLeft:e.spacing.small}));var y=n.default.memo(({altText:r,message:o,leftAsset:l,rightAsset:d,background:m,show:c,autoDismiss:u,onDismiss:f=()=>{},onClick:y,containerClass:h,disableOutsideClick:E=!1,disableClickAnimation:k=!1,containerStyle:x,removeHardcodedColorMode:w=!1,textColor:T="text_Highest_Emphasis"})=>{const C=a.useTheme(),[A,$]=s.useState(c),Y=s.useRef(),q=i.isEmpty(r)?o:r,L=s.useRef(null);var M;return M=L,s.useEffect(()=>{if(!E)return document.addEventListener("mousedown",e),()=>{document.removeEventListener("mousedown",e)};function e(e){M.current&&!M.current.contains(e.target)&&($(!1),f())}},[M]),s.useEffect(()=>{$(c),c||clearTimeout(Y.current)},[c]),s.useEffect(()=>(u&&c&&(Y.current=setTimeout(()=>{$(!1),f()},4e3)),()=>{Y.current&&clearTimeout(Y.current)}),[u,f,c]),n.default.createElement(t.ThemeProvider,{theme:C,colorMode:w?C.colorMode:"dark"},n.default.createElement(v,{"aria-label":q,background:m,hasAssets:!i.isEmpty(l)||!i.isEmpty(d),visible:A,ref:L,onClick:y,className:h,"data-testid":"toast-container",style:x},n.default.createElement(b,{disableClickAnimation:k},!i.isEmpty(l)&&n.default.createElement(g,{"aria-hidden":!0},l),n.default.createElement(e.Text,{maxLines:2,variant:"V2.body3.neutral.medium",color:T,"data-testid":"toast-message","aria-hidden":!0},o),!i.isEmpty(d)&&n.default.createElement(p,{"aria-hidden":!0},d))))});exports.Toast=y;
//# sourceMappingURL=Toast-rao2EZ58.js.map
