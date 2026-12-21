"use strict";var e=require("@swiggy-private/dls-web-common/dist/components/themes/CornerRadiusMapping/mapping"),t=require("styled-components"),i=require("./utils-DoLiNSpc.js");function o(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var a=o(t);const n=t.keyframes`
    from {
        margin-top: -48px;
    }
    to {
        margin-top: -16px;
    }
`,r=t.keyframes`
    from {
        margin-top: -16px;
    }
    to {
        margin-top: -48px;
    }
`,s=t.keyframes`
    0% {
        margin-left: 0px;
    }
    25% {
        margin-left: -4px;
    }
    50% {
        margin-left: 4px;
    }
    75% {
        margin-left: -2px;
    }
    100% {
        margin-left: 0px;
    }
`,d=t.css`
    animation: 200ms ${s} linear;
`,l=t.css`
    animation: ${n} 200ms cubic-bezier(1, 0.5, 0, 0.5);
`,p=t.css`
    animation: ${r} 80ms cubic-bezier(1, 0, 1, 1);
`,m=a.default.div`
    width: 100%;
    position: relative;
    ${({showError:e})=>e&&d}
    ${({disabled:e})=>e&&"pointer-events: none;"}
`,c=a.default.input(({theme:t,leftActionWidth:o,rightSideWidth:a,showError:n,disabled:r,disableTransparentBackground:s})=>{const{colorMode:d}=t;return Object.assign(Object.assign({width:"100%",padding:t.spacing.medium,height:"56px",paddingRight:`${16+a}px`,paddingLeft:`calc(16px + ${t.spacing.xxSmall} + ${o}px)`,border:`1.5px solid ${i.getTextFieldThemeColor(t,r,n)}`,color:i.getTextColor(t,r),background:r&&!s?"transparent":t.colors[d].background_Primary,boxSizing:"border-box",appearance:"none",outline:"none",borderRadius:e.getCornerRadius(t,"medium"),transition:"border-color 0.3s ease",textOverflow:"ellipsis"},t.typography["V2.body1.neutral.medium"]),{"&:focus":{borderColor:i.getTextFieldThemeColor(t,r,n,!0),caretColor:i.getTextFieldThemeColor(t,r,n,!0),boxShadow:"0px 8px 16px rgba(27, 30, 36, 0.1)"},"&:focus + label":Object.assign({top:`calc(${t.spacing.xSmall} * -1)`,left:t.spacing.medium,color:i.getPlaceHolderTextColor(t,r,n,!0)},t.typography["V2.body3.neutral.medium"]),"&:-webkit-outer-spin-button":{WebkitAppearance:"none",MozAppearance:"textfield",appearance:"none",margin:0},"&:-webkit-autofill, &:-webkit-autofill:focus, &:-webkit-autofill:hover":{boxShadow:"0 0 0 40rem #fff inset"},"&:in-range::-webkit-datetime-edit-year-field, &:in-range::-webkit-datetime-edit-month-field, &:in-range::-webkit-datetime-edit-day-field,&:in-range::-webkit-datetime-edit-text":{display:"none"},"&:in-range::-webkit-calendar-picker-indicator":{backgroundImage:"none",width:"100%"},"&::-webkit-date-and-time-value":{textAlign:"inherit"}})}),g=a.default.label(({theme:e,showError:t,labelActive:o,disabled:a,focused:n,colors:r})=>{const{colorMode:s}=e;return Object.assign({position:"absolute",width:"fit-content",top:o?`calc(${e.spacing.xSmall} * -1)`:e.spacing.medium,left:e.spacing.medium,right:o?e.spacing.xxLarge:e.spacing.medium,padding:`${e.spacing.xxxSmall} ${e.spacing.xxSmall}`,overflow:"hidden",pointerEvents:"none",textOverflow:"ellipsis",color:i.getPlaceHolderTextColor(e,a,t,n,r),background:!o&&a?"transparent":e.colors[s].background_Primary,transition:"top 0.1s ease, left 0.1s ease, color 0.1s ease, font-size 0.1s ease",display:"-webkit-box",wordWrap:"break-word","-webkit-line-clamp":"1","-webkit-box-orient":"vertical"},o?e.typography["V2.body3.neutral.medium"]:e.typography["V2.body2.neutral.medium"])}),u=a.default.span(({theme:e,disabled:t,isTextField:i,inputLimit:o})=>Object.assign(Object.assign({position:"absolute",right:e.spacing.medium,top:e.spacing.medium,display:"flex",justifyContent:"space-evenly",alignItems:"center",pointerEvents:t?"none":void 0},i&&{top:"none",bottom:e.spacing.medium}),o&&{bottom:e.spacing.xxLarge})),b=a.default.span`
    position: relative;
    z-index: -1;
    width: 100%;
    display: flex;
    border-radius: 0 0 ${({theme:t})=>e.getCornerRadius(t,"medium")}
        ${({theme:t})=>e.getCornerRadius(t,"medium")};
    background: ${({theme:e,showError:t})=>t?e.colors[e.colorMode].negative_Sub:e.colors[e.colorMode].background_Secondary};
    padding: ${({theme:e})=>e.spacing.xLarge} ${({theme:e})=>e.spacing.medium}
        ${({theme:e})=>e.spacing.xSmall};
    margin-top: calc(${({theme:e})=>e.spacing.medium} * -1);
    box-sizing: border-box;
    ${({showError:e})=>(e=>!0===e?l:!1===e?p:"")(e)}
`,x=a.default.span(({theme:e})=>({position:"absolute",left:e.spacing.medium,top:e.spacing.medium,display:"flex",alignItems:"center"}));exports.ControlText=b,exports.PlaceholderText=g,exports.StyledActionContainer=u,exports.StyledInputBox=c,exports.StyledLeftActionContainer=x,exports.StyledTextFieldContainer=m;
//# sourceMappingURL=styled-B05o8vqe.js.map
