"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-common/dist/hooks/useEffectOnce"),o=require("@swiggy-private/dls-web-common/dist/components/HapticsProvider"),r=require("@swiggy-private/dls-web-icons/dist/SpriteIconWeb"),a=require("../Portal/index.js"),n=require("../../OverflowHidden-Dy_isMlh.js"),i=require("styled-components"),l=require("../FocusTrap/index.js"),s=require("./types.js");function d(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}require("@swiggy-private/dls-web-theme/dist/components/ThemeProvider");var c=d(e),u=d(t),m=d(i);const f=i.keyframes`
    from { transform: translate3d(0, 100%, 0); }
    to { transform: translate3d(0, 0, 0); }
`,v=i.keyframes`
    from { transform: translate3d(0, 0, 0); }
    to { transform: translate3d(0, 100%, 0); }
`,p=m.default.div(({theme:e,elevation:t,positionFromBottom:o,hasCustomPadding:r,overflowY:a,backgroundColor:n,isBottomSheetV3:l=!1})=>{const s=r?void 0:e.spacing.medium;let d=r?void 0:e.spacing.xLarge;return!r&&l&&(d=e.spacing.medium),i.css`
            border-top-left-radius: ${e.cornerRadius.xLarge};
            border-top-right-radius: ${e.cornerRadius.xLarge};
            background-color: ${e.colors[e.colorMode][n||"background_Primary"]};
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            min-height: 100px;
            max-height: ${l?`calc(85% - ${o}px)`:`calc(90% - ${o}px)`};
            overflow-y: ${a||"auto"};
            z-index: ${e.elevation[e.colorMode][t].zIndex};
            box-shadow: ${e.elevation[e.colorMode][t].boxShadow};
            padding: ${s};
            padding-top: ${d};
            will-change: transform;

            &.open {
                animation: 250ms ${f};
                transform: translate3d(0, 0, 0);
                bottom: ${o}px;
            }

            ,
            &.close {
                animation: 250ms ${v};
                transform: translate3d(0, 100%, 0);
            }
        `}),b=m.default.div(({theme:e,elevation:t,isLightOverlay:o})=>({zIndex:e.elevation[e.colorMode][t].zIndex-1,position:"fixed",bottom:0,left:0,right:0,top:0,transition:"all 300ms ease-in-out",background:o?e.colors[e.colorMode].background_Overlay_Light:e.colors[e.colorMode].background_Overlay_Dark,opacity:0,display:"none","&.visible":{opacity:1,transition:"all 300ms ease-in-out",touchAction:"none",display:"block"}})),g=m.default.button(({theme:e,isBottomSheetV3:t=!1,bottom:o,elevation:r})=>({display:"flex",justifyContent:"center",alignItems:"center",cursor:"pointer",background:t?e.colors[e.colorMode].background_inverse_Primary:e.colors[e.colorMode].background_Primary,borderRadius:e.cornerRadius.rounded,boxShadow:"0px 2px 6px rgba(0, 0, 0, 0.12)",border:"none",outline:"none",font:"initial",height:t?"44px":"28px",width:t?"44px":"28px",position:t?"fixed":"absolute",top:t?void 0:e.spacing.medium,bottom:t&&"number"==typeof o?`${o}px`:void 0,left:t?"50%":void 0,right:t?void 0:e.spacing.medium,transform:t?"translateX(-50%)":void 0,zIndex:t&&r?e.elevation[e.colorMode][r].zIndex+1:void 0}));const h=e.memo(function({onClick:t,visible:o,elevation:r,isLightOverlay:a}){const n=e.useCallback(()=>{null==t||t()},[t]),i=e.useCallback(e=>{"Enter"!==e.key&&" "!==e.key||(e.preventDefault(),null==t||t())},[t]);return c.default.createElement(b,{role:"button",tabIndex:0,"aria-label":"Close overlay",elevation:r,className:o?"visible":"",onClick:n,onKeyDown:i,isLightOverlay:a,"data-testid":"half-card-overlay"})});exports.HalfCard=({onClose:t,children:i,isOpen:d,closeOnOverlayClick:m=!0,positionFromBottom:f=0,elevation:v="halfcards_And_Popups",hasCustomPadding:b,hideCloseIcon:y,isLightOverlay:x,backgroundColor:w,overflowY:k,root:C,variant:E=s.HALF_CARD_VARIANT.DEFAULT})=>{const _=o.useDlsHaptics(),[O,L]=e.useState(d),[$,R]=e.useState(d),S=e.useRef(null),A=e.useRef(null),[I,M]=e.useState(null),[P,T]=e.useState(!1),q=e.useRef(null),z=e.useRef(null),H=E===s.HALF_CARD_VARIANT.V3,F=O&&H&&!y&&P&&null!==I,V=e.useCallback(()=>{S.current&&M(S.current.offsetHeight)},[]),B=e.useCallback(()=>{q.current&&clearTimeout(q.current),window.removeEventListener("resize",V),A.current&&A.current.disconnect(),z.current&&z.current.disconnect()},[V]);u.default(()=>()=>{document.body.style.overflow=""}),e.useEffect(()=>{d?(L(!0),R(!0)):(L(!1),setTimeout(()=>R(!1),250))},[d]),e.useEffect(()=>{if(!H)return;const e=()=>{V(),T(!0)};return O?(q.current=setTimeout(e,250),S.current&&(void 0!==window.ResizeObserver?(A.current=new ResizeObserver(()=>{V()}),A.current.observe(S.current)):void 0!==window.MutationObserver&&(z.current=new MutationObserver(()=>{V()}),z.current.observe(S.current,{childList:!0,subtree:!0,attributes:!0,characterData:!0})))):T(!1),window.addEventListener("resize",V),()=>{B()}},[B,H,O,V]);const D=e.useCallback(()=>{var e;L(!1),null===(e=null==_?void 0:_.triggerHaptic)||void 0===e||e.call(_,o.VibrateAmplitudeTypes.WEAK),H&&(B(),T(!1)),setTimeout(()=>{R(!1),t&&t()},250)},[B,t,H,_]),j=e.useCallback(()=>{m&&D()},[m,D]);return $?c.default.createElement(a.Portal,{root:C},c.default.createElement(n.OverflowHidden,{hide:O},c.default.createElement(l.FocusTrap,{onClose:D},F&&c.default.createElement(g,{onClick:D,"aria-label":"Close",isBottomSheetV3:H,bottom:f+I+16,elevation:v},c.default.createElement(r.SpriteIconWeb,{fillColor:"text_inverse_Highest_Emphasis",iconName:"close16"})),c.default.createElement(p,{role:"dialog","aria-modal":O,ref:S,className:O?"open":"close",elevation:v,positionFromBottom:f,overflowY:k,hasCustomPadding:b,backgroundColor:w,isBottomSheetV3:H},O?c.default.createElement(c.default.Fragment,null,!y&&!H&&c.default.createElement(g,{onClick:D,"aria-label":"Close",isBottomSheetV3:H},c.default.createElement(r.SpriteIconWeb,{fillColor:"text_Med_Emphasis",iconName:"close12"})),i):null),O&&c.default.createElement(h,{elevation:v,visible:O,onClick:j,isLightOverlay:x})))):null};
//# sourceMappingURL=index.js.map
