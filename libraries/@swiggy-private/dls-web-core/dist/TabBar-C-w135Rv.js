"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-common/dist/components/HapticsProvider"),r=require("@swiggy-private/js-utils"),a=require("./components/TabContainer/types.js"),n=require("styled-components"),i=require("./hide-scrollbar-Dfw6rsP6.js"),o=require("./Tab-CvkSOKme.js"),l=require("./components/ElementVisibilitySensor/index.js");function s(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var u=s(e),d=s(n);const c=d.default.div`
    position: relative;
    margin: ${({isPill:e,theme:t})=>e?0:`0 ${t.spacing.xSmall}`};
`,f=d.default.div(({theme:e,containerBgColor:t,isPill:a})=>Object.assign(Object.assign(Object.assign({display:"flex",padding:a?0:e.spacing.xxSmall,gap:e.spacing.xSmall,alignItems:"center",backgroundColor:a?"transparent":e.colors[e.colorMode].background_Tertiary,borderRadius:a?0:e.cornerRadius.halfRounded,overflowX:"auto",position:"relative"},i.hideScrollbar),!r.isEmpty(t)&&!a&&{backgroundColor:e.colors[e.colorMode][t]}),a&&{paddingBottom:e.spacing.xxxSmall,paddingLeft:e.spacing.small,paddingRight:e.spacing.small})),b=d.default.div`
    position: absolute;
    top: 4px;
    bottom: 4px;
    height: calc(100% - 8px);
    background-color: ${({theme:e,tabBarTheme:t})=>e.colors[e.colorMode][o.getBackgroundColorKey(t)]};
    border-radius: ${({theme:e,tabBarTheme:t})=>t===a.TabBarTheme.LEXUS?e.cornerRadius.halfRounded:e.cornerRadius.xLarge};
    ${({tabBarTheme:e})=>e===a.TabBarTheme.LEXUS&&"box-shadow: 0px 4px 5px rgba(0, 0, 0, 0.05);"}
    transition: left 0.2s ease-in-out;
`,m=d.default.div`
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50px;
    border-radius: 0 ${({theme:e})=>e.cornerRadius.halfRounded} 0 0;
    pointer-events: none;
    display: ${({show:e})=>e?"block":"none"};
    z-index: 2;
`,h=d.default(m)`
    left: -1px;
    background: linear-gradient(270deg, rgba(240, 240, 245, 0%) 0%, #f0f0f5 99.5%);
    border-radius: ${({theme:e})=>e.cornerRadius.halfRounded} 0 0
        ${({theme:e})=>e.cornerRadius.halfRounded};
`,g=d.default(m)`
    right: -1px;
    background: linear-gradient(90deg, rgba(240, 240, 245, 0%) 0%, #f0f0f5 99.5%);
    border-radius: 0 ${({theme:e})=>e.cornerRadius.halfRounded}
        ${({theme:e})=>e.cornerRadius.halfRounded} 0;
`,p=d.default(l.ElementVisibilitySensor)(({isRight:e})=>Object.assign({position:"absolute"},e&&{right:0}));var v=e.memo(({items:n,tabBarTheme:i,variant:l=a.TabVariant.TABBED,onClick:s,containerBgColor:d,enableObserver:m=!1})=>{const v=t.useDlsHaptics(),[x,R]=e.useState({left:4,width:0}),T=e.useRef([]),y=e.useRef(null),k=e.useRef(null),w=e.useRef(null),[C,E]=e.useState(!1),[B,S]=e.useState(!1),L=e.useCallback((e,r)=>{var a;if(e.isDisabled)return;const n=y.current,i=T.current[r];if(n&&i){const e=n.clientWidth,t=i.offsetWidth,r=i.offsetLeft-e/2+t/2,a=n.scrollWidth-e,o=Math.max(0,Math.min(r,a));n.scrollTo({left:o,behavior:"smooth"})}null===(a=null==v?void 0:v.triggerHaptic)||void 0===a||a.call(v,t.VibrateAmplitudeTypes.EDGE_SWAP),s(e)},[s,v]),j=e.useMemo(()=>null==n?void 0:n.findIndex(e=>null==e?void 0:e.isSelected),[n]),O=l===a.TabVariant.PILL,$=e.useCallback(()=>{E(!0)},[]),q=e.useCallback(()=>{E(!1)},[]),M=e.useCallback(()=>{S(!0)},[]),P=e.useCallback(()=>{S(!1)},[]),V=e.useCallback((e,t,r)=>{e?q():$()},[$,q]),W=e.useCallback((e,t,r)=>{e?P():M()},[M,P]);return e.useEffect(()=>{var e,t,a;if(-1===j)return;const n=null===(e=T.current)||void 0===e?void 0:e[j],i=y.current;if(n&&i){if(m){const e=()=>{requestAnimationFrame(()=>{const{offsetLeft:e,offsetWidth:t}=n;R({left:e,width:t})})},o=r.debounce(e,16);return e(),"undefined"!=typeof window&&(null===(t=k.current)||void 0===t||t.disconnect(),null===(a=w.current)||void 0===a||a.disconnect(),k.current=null,w.current=null,void 0!==window.ResizeObserver?(k.current=new ResizeObserver(o),k.current.observe(i)):"undefined"!=typeof MutationObserver&&(w.current=new MutationObserver(o),w.current.observe(i,{childList:!0,subtree:!0}))),()=>{var e,t;null===(e=k.current)||void 0===e||e.disconnect(),null===(t=w.current)||void 0===t||t.disconnect(),k.current=null,w.current=null}}requestAnimationFrame(()=>{const{offsetLeft:e,offsetWidth:t}=n;R({left:e,width:t})})}},[j,n,m,l]),u.default.createElement(c,{isPill:O},!O&&u.default.createElement(h,{show:C}),!O&&u.default.createElement(g,{show:B}),u.default.createElement(f,{ref:y,containerBgColor:d,isPill:O},u.default.createElement(p,{onVisibilityChange:V,senseOnce:!1},u.default.createElement("div",null)),!O&&u.default.createElement(b,{style:x,tabBarTheme:i}),n.map((e,t)=>{const r=t===n.length-1;return u.default.createElement(o.Tab,Object.assign({ref:e=>T.current[t]=e,key:t},e,{tabBarTheme:i,variant:l,onClick:()=>L(e,t),isLastItem:r,onLastItemVisibilityChange:W}))})))});exports.TabBar=v;
//# sourceMappingURL=TabBar-C-w135Rv.js.map
