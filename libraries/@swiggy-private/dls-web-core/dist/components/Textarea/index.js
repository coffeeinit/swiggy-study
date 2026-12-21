"use strict";var e=require("react"),t=require("@swiggy-private/js-utils"),r=require("@swiggy-private/dls-web-common/dist/hooks/useAutoResizeText"),a=require("../../RightSideAction-DpQ8DZyO.js"),i=require("../Text/index.js"),o=require("../../styled-B05o8vqe.js"),n=require("styled-components"),s=require("../../hide-scrollbar-Dfw6rsP6.js"),l=require("@swiggy-private/dls-web-common/dist/components/themes/CornerRadiusMapping/mapping"),d=require("./types.js");function c(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}require("../../_tslib-DHCWbqcQ.js"),require("@swiggy-private/dls-web-icons/dist/GenericIconWeb"),require("@swiggy-private/dls-web-icons/dist/SpriteIconWeb"),require("@swiggy-private/dls-web-common/dist/components/types"),require("../TextField/types.js"),require("../../utils-DoLiNSpc.js");var u=c(e),p=c(n);const g=n.keyframes`
    from {
        margin-top: -48px;
    }
    to {
        margin-top: -16px;
    }
`,m=n.keyframes`
    from {
        margin-top: -16px;
    }
    to {
        margin-top: -48px;
    }
`,b=n.keyframes`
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
`,x=n.css`
    animation: 200ms ${b} linear;
`,h=n.css`
    animation: ${g} 200ms cubic-bezier(1, 0.5, 0, 0.5);
`,f=n.css`
    animation: ${m} 80ms cubic-bezier(1, 0, 1, 1);
`,y=(e,t,r,a)=>{const{colorMode:i}=e;return t?e.colors[i].background_Overlay_Light:r?e.colors[i].negative:a?e.colors[i].border_Selected:e.colors[i].background_Overlay_Light},w=(e,t,r,a)=>{const{colorMode:i}=e;return t?e.colors[i].text_Low_Emphasis:r?e.colors[i].negative:a?e.colors[i].primary:e.colors[i].text_Low_Emphasis},v=(e,t)=>{const{colorMode:r}=e;return t?e.colors[r].text_Low_Emphasis:e.colors[r].text_Highest_Emphasis},E=p.default.div`
    width: 100%;
    position: relative;
    ${({showError:e})=>e&&x};
    ${({disabled:e})=>e&&"pointer-events: none;"}
`,k=p.default.div(({theme:e,showError:t,disabled:r,focused:a,isLowEmphasis:i=!1,disableTransparentBackground:o,backgroundColor:n})=>{let s=e.colors[e.colorMode].background_Primary;return n&&(s=e.colors[e.colorMode][n]),r&&!o&&(s="transparent"),Object.assign(Object.assign({padding:e.cornerRadius.medium,border:`1.5px solid ${y(e,r,t)}`,background:s,borderRadius:l.getCornerRadius(e,"medium")},i&&{border:"none",borderBottom:`1px solid ${y(e,r,t)}`,borderRadius:0,paddingBottom:"10px",paddingLeft:e.spacing.xxxSmall,paddingRight:e.spacing.empty,display:"flex",gap:"30px",alignItems:"flex-end"}),{borderColor:a?y(e,r,t,!0):void 0,caretColor:a?y(e,r,t,!0):void 0,boxShadow:a&&!i?"0px 8px 16px rgba(27, 30, 36, 0.1)":void 0})}),T=p.default.textarea(({theme:e,showError:t,disabled:r,maxHeight:a,actionWidth:i,inputTypography:o,backgroundColor:n})=>{const{colorMode:l}=e;let d=e.colors[l].background_Primary;return n&&(d=e.colors[l][n]),r&&(d="transparent"),Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({width:"100%",border:"none",display:"flex",color:v(e,r),background:d,boxSizing:"border-box",appearance:"none",outline:"none",transition:"border-color 0.3s ease",resize:"none",padding:0},o?e.typography[o]:e.typography["V2.body1.neutral.medium"]),s.hideScrollbar),{"&:focus + label":Object.assign({top:`calc(${e.spacing.xSmall} * -1)`,left:e.spacing.medium,color:w(e,r,t,!0)},e.typography["V2.body3.neutral.medium"]),"&:-webkit-outer-spin-button":{WebkitAppearance:"none",MozAppearance:"textfield",appearance:"none",margin:0},"&:-webkit-autofill, &:-webkit-autofill:focus, &:-webkit-autofill:hover":{boxShadow:"0 0 0 40rem #fff inset"},"&:in-range::-webkit-datetime-edit-year-field, &:in-range::-webkit-datetime-edit-month-field, &:in-range::-webkit-datetime-edit-day-field,&:in-range::-webkit-datetime-edit-text":{display:"none"},"&:in-range::-webkit-calendar-picker-indicator":{backgroundImage:"none",width:"100%"}}),a&&{maxHeight:a}),i&&{paddingRight:"32px"})}),S=p.default.label(({theme:e,showError:t,labelActive:r,disabled:a,focused:i})=>{const{colorMode:o}=e;return Object.assign({position:"absolute",width:"fit-content",top:r?`calc(${e.spacing.xSmall} * -1)`:e.spacing.medium,left:e.spacing.medium,right:r?e.spacing.xxLarge:e.spacing.medium,padding:`${e.spacing.xxxSmall} ${e.spacing.xxSmall}`,overflow:"hidden",pointerEvents:"none",textOverflow:"ellipsis",color:w(e,a,t,i),background:!r&&a?"transparent":e.colors[o].background_Primary,transition:"top 0.1s ease, left 0.1s ease, color 0.1s ease, font-size 0.1s ease",display:"-webkit-box",wordWrap:"break-word","-webkit-line-clamp":"1","-webkit-box-orient":"vertical"},r?e.typography["V2.body3.neutral.medium"]:e.typography["V2.body1.neutral.medium"])}),_=p.default.span(({theme:e})=>({position:"relative",display:"flex",justifyContent:"flex-end",alignItems:"center",marginTop:e.spacing.xxSmall})),j=p.default.span`
    position: relative;
    z-index: -1;
    width: 100%;
    display: flex;
    border-radius: 0 0 ${({theme:e})=>l.getCornerRadius(e,"medium")}
        ${({theme:e})=>l.getCornerRadius(e,"medium")};
    background: ${({theme:e,showError:t})=>t?e.colors[e.colorMode].negative_Sub:e.colors[e.colorMode].background_Secondary};
    padding: ${({theme:e})=>e.spacing.xLarge} ${({theme:e})=>e.spacing.medium}
        ${({theme:e})=>e.spacing.xSmall};
    left: 0;
    box-sizing: border-box;
    margin-top: calc(${({theme:e})=>e.spacing.medium} * -1);
    ${({showError:e})=>(e=>!0===e?h:!1===e?f:"")(e)}
`,$=u.default.forwardRef((n,s)=>{const{label:l,value:c,ariaLabel:p,name:g,hintText:m,errorText:b,onChange:x,onLimitExceed:h,onBlur:f,onFocus:y,isDisabled:w,inputLimit:v,containerStyle:$,inputStyle:C,placeHolderStyle:L,attrs:q,hideCharCount:R,autoResize:A=!1,maxHeight:M,rightActionDetails:O,variant:z=d.TextAreaVariant.DEFAULT,inputTypography:V,backgroundColor:H}=n,I=c&&v?c.substring(0,v):c,[W,B]=e.useState(!!I),[D,F]=e.useState(!1),P=z===d.TextAreaVariant.LOW_EMPHASIS;r.useAutoResizeText(s,I,A);const G=e.useCallback(e=>{const t=e.currentTarget.value;if(void 0!==v&&t.length>v)return e.currentTarget.value=c,void(null==h||h());x(t)},[v,x,h,c]),U=e.useCallback(e=>{if(!v)return;const t=e.clipboardData.getData("text"),r=e.currentTarget.value,a=e.currentTarget.selectionStart||0,i=e.currentTarget.selectionEnd||0,o=r.substring(0,a)+t+r.substring(i);if(o.length>v){e.preventDefault();const t=o.substring(0,v);e.currentTarget.value=t,x(t),null==h||h()}},[v,x,h]),J=e.useCallback(e=>{c||B(!1),F(!1),null==f||f(e.currentTarget.value)},[f,c]),K=e.useCallback(e=>{B(!0),F(!0);const t=e.currentTarget.value.length;e.currentTarget.setSelectionRange(t,t),null==y||y()},[y]);return e.useEffect(()=>{t.isEmpty(c)||W||B(!0),W&&t.isEmpty(c)&&B(!1)},[c,W]),u.default.createElement(E,{showError:!!b,disabled:w,style:$,focused:D},u.default.createElement(k,{showError:!!b,disabled:w,style:$,focused:D,isLowEmphasis:P,disableTransparentBackground:!t.isEmpty(b)||!t.isEmpty(m),backgroundColor:H},u.default.createElement(T,Object.assign({id:g,name:g,ref:s,value:I,onInput:G,onPaste:U,onBlur:J,onFocus:K,disabled:w,"aria-label":p,showError:!!b,style:C,maxHeight:M,actionWidth:null==O?void 0:O.length,inputTypography:V,backgroundColor:H},q)),!!l&&u.default.createElement(S,{showError:!!b,labelActive:W,disabled:w,focused:D,htmlFor:g,style:L},l),!R&&null!=v&&u.default.createElement(_,null,u.default.createElement(i.Text,{color:""+(P&&!t.isEmpty(b)?"negative":"text_Med_Emphasis"),variant:""+(P?"V2.overline.neutral.bold":"V2.body3.neutral.regular")},`${I.length}/${v}`))),u.default.createElement(o.StyledActionContainer,{disabled:w,inputLimit:v,isTextField:!0},null==O?void 0:O.map(e=>u.default.createElement(a.RightSideAction,{action:e,value:c,inputLimit:v,focused:D}))),!t.isEmpty(m)&&t.isEmpty(b)&&u.default.createElement(j,null,u.default.createElement(i.Text,{color:"text_Med_Emphasis",variant:"V2.body3.neutral.medium",maxLines:2},m)),!P&&!t.isEmpty(b)&&u.default.createElement(j,{showError:!!b},u.default.createElement(i.Text,{color:"negative",variant:"V2.body3.neutral.medium",maxLines:2},b)))});exports.Textarea=$;
//# sourceMappingURL=index.js.map
