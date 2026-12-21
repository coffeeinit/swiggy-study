"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Text"),l=require("styled-components"),a=require("./components/EMICard/constants/index.js");function n(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var r=n(e),i=n(l);const o=i.default.div(({theme:e})=>({marginLeft:e.spacing.xxSmall,marginBottom:e.spacing.xxSmall,textAlign:"left"})),u=i.default.ul`
    list-style-type: none;
    padding-left: 0;
    margin: 0;
`,c=i.default(u)`
    transition: max-height 0.3s ease-in-out;
    max-height: ${({maxHeight:e})=>e}px;
    overflow: hidden;
`,d=i.default.li`
    display: flex;

    &::before {
        content: "•";
        color: ${e=>e.theme.colors[e.theme.colorMode].text_Low_Emphasis};
        font-size: ${14}px;
        margin-right: ${e=>e.theme.spacing.xSmall};
        align-self: baseline;
    }
`,m=i.default(t.Text)(({theme:e})=>({marginTop:e.spacing.xxSmall})),s=i.default.span(({theme:e})=>({marginLeft:e.spacing.xxSmall})),f=i.default.div(({theme:e})=>({display:"flex",alignItems:"center",marginTop:e.spacing.xSmall,marginBottom:e.spacing.xSmall,gap:e.spacing.xSmall})),x=i.default(t.Text)(({theme:e})=>({flexShrink:0})),g=i.default.div(({theme:e})=>({flex:1,height:"1px",background:`linear-gradient(to right, ${e.colors[e.colorMode].border_Secondary}, transparent)`})),p="Read more",E="Read less";var h=e.memo(({lines:l,tncHeaderText:n,showFullTnc:i,updateParentHeight:h,onReadMoreClickEvent:T})=>{const[v,_]=e.useState(!1),[S,y]=e.useState(0),b=e.useRef(null),A=!i&&l.length>2,I=i?l:l.slice(0,2),L=l.slice(2),k=()=>{_(e=>!e),null==T||T()};e.useEffect(()=>{if(b.current){const e=v?b.current.scrollHeight:0;y(e),null==h||h(e)}},[v,h]);const w=e.useCallback(()=>L.map((e,l)=>r.default.createElement(d,{key:l},r.default.createElement(t.Text,{variant:"V2.overline.neutral.regular",color:"text_Low_Emphasis"},e))),[L]);return r.default.createElement(o,null,n&&r.default.createElement(f,null,r.default.createElement(x,{variant:"V2.overline.neutral.medium",color:"text_Med_Emphasis",role:a.A11Y_ROLES.HEADING,"aria-level":a.A11Y_ATTRIBUTES.HEADING_LEVEL_3,id:"emi-tnc-header"},n),r.default.createElement(g,{"aria-hidden":"true"})),r.default.createElement(u,null,I.map((e,l)=>r.default.createElement(d,{key:l},r.default.createElement(t.Text,{variant:"V2.overline.neutral.regular",color:"text_Low_Emphasis"},e)))),A&&r.default.createElement(r.default.Fragment,null,r.default.createElement(c,{maxHeight:S,ref:b},w()),r.default.createElement(m,{variant:"V2.overline.neutral.bold",color:"text_Button_Secondary",onClick:k,role:a.A11Y_ROLES.BUTTON,tabIndex:a.A11Y_ATTRIBUTES.TAB_INDEX,onKeyDown:e=>{"Enter"===e.key&&k()},"aria-label":v?E:p,"aria-expanded":v},v?r.default.createElement("span",null,"- ",r.default.createElement(s,null,E)):r.default.createElement("span",null,"+ ",r.default.createElement(s,null,p)))))});exports.EMITnc=h;
//# sourceMappingURL=EMITnc-BD01g_IQ.js.map
