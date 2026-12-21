"use strict";var t=require("react"),e=require("./index.es-CVBgIZoZ.js"),n=require("@swiggy-private/dls-web-common/dist/constants/FontMap"),i=require("./WidgetController/widgets/GridWidgetLayout/TextContentCard/type.js"),l=require("styled-components"),o=require("@swiggy-private/dls-web-core/dist/components/Image"),d=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("./WidgetControllerContext-B2xWjpQh.js");function a(t){return t&&"object"==typeof t&&"default"in t?t:{default:t}}require("./DeviceContext-1WlwRjZF.js"),require("./RouterContext-DLx4w1Wq.js");var u=a(t),c=a(l);const s=12,g="primary_Sub",v="V2.body2.neutral.medium",m="text_Highest_Emphasis",x="QUICK_ACTION",f=t=>e.E(t)?"":e.H(t)||"",C=t=>(null==t?void 0:t.color)||m,p=t=>(null==t?void 0:t.font)&&n.FONT_TYPOGRAPHY_MAP[t.font]?n.FONT_TYPOGRAPHY_MAP[t.font]:v,h=t=>{if(!(null==t?void 0:t.alignment))return i.TextAlignment.LEFT;return Object.values(i.TextAlignment).includes(t.alignment)?t.alignment:i.TextAlignment.LEFT},E=(t,e)=>{const n=t.includes("?")?t.split("?")[1]:t;return new URLSearchParams(n).get(e)},y=c.default.div`
    background: ${({theme:t})=>t.colors[t.colorMode].background_Primary};
    padding: ${({theme:t})=>t.spacing.medium};
    width: 100%;
`,T=c.default.div`
    display: flex;
    flex-direction: column;
    width: 100%;
`,_=c.default.button`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: ${({theme:t,isFirst:e,isLast:n})=>e?t.spacing.medium:n?0:t.spacing.small};
    width: 100%;
    background: transparent;
    border: none;
    outline: none;
    cursor: pointer;
`,b=c.default.div`
    display: flex;
    align-items: center;
    gap: ${({theme:t})=>t.spacing.xSmall};
`,S=c.default.div`
    display: flex;
    align-items: center;
    gap: ${({theme:t})=>t.spacing.xxSmall};
`,k=c.default.div`
    background-color: ${({theme:t,background:e})=>{var n;return e&&null!==(n=t.colors[t.colorMode][e])&&void 0!==n?n:"transparent"}};
    border-radius: ${({theme:t})=>t.cornerRadius.xxSmall};
    padding: ${({theme:t})=>t.spacing.xxxSmall};
    width: ${t=>t.size}px;
    height: ${t=>t.size}px;
    display: flex;
    align-items: center;
    justify-content: center;
`;c.default.div`
    width: 100%;
    height: 1px;
    background: ${({theme:t})=>t.colors[t.colorMode].border_Inverse_Tertiary};
    margin: 0;
`;const A=({row:t,isLast:n,isFirst:i,onClick:l})=>{var r,a,c,v,m,x,E,y,T,A,w,L,I,M,q,O,$,H;const R=null===(r=t.leftContent)||void 0===r?void 0:r.icon,W=null===(a=t.rightContent)||void 0===a?void 0:a.icon,F=(null==R?void 0:R.iconBackgroundColor)||g,P=(null===(c=null==R?void 0:R.iconSize)||void 0===c?void 0:c.width)||s,j=(null===(v=null==W?void 0:W.iconSize)||void 0===v?void 0:v.width)||s;return u.default.createElement(u.default.Fragment,null,u.default.createElement(_,{onClick:l,type:"button",isFirst:i,isLast:n},u.default.createElement(b,null,!e.E(null==R?void 0:R.id)&&u.default.createElement(k,{background:F,size:P+8},u.default.createElement(o.Image,{src:f((null==R?void 0:R.id)||""),alt:(null===(x=null===(m=t.leftContent)||void 0===m?void 0:m.text)||void 0===x?void 0:x.info)||"",cloudinaryHeight:2*P,cloudinaryWidth:2*P,height:String(P),width:String(P)})),u.default.createElement(d.Text,{variant:p(null===(E=t.leftContent)||void 0===E?void 0:E.text),color:C(null===(y=t.leftContent)||void 0===y?void 0:y.text),textAlign:h(null===(T=t.leftContent)||void 0===T?void 0:T.text)},(null===(w=null===(A=t.leftContent)||void 0===A?void 0:A.text)||void 0===w?void 0:w.info)||"")),u.default.createElement(S,null,!e.E(null===(I=null===(L=t.rightContent)||void 0===L?void 0:L.text)||void 0===I?void 0:I.info)&&u.default.createElement(d.Text,{variant:p(null===(M=t.rightContent)||void 0===M?void 0:M.text),color:C(null===(q=t.rightContent)||void 0===q?void 0:q.text),textAlign:h(null===(O=t.rightContent)||void 0===O?void 0:O.text)},(null===(H=null===($=t.rightContent)||void 0===$?void 0:$.text)||void 0===H?void 0:H.info)||""),!e.E(null==W?void 0:W.id)&&u.default.createElement(o.Image,{src:f((null==W?void 0:W.id)||""),alt:"Action icon",cloudinaryHeight:2*j,cloudinaryWidth:2*j,height:String(j),width:String(j)}))))},w=({textContentWidgets:n})=>{const{clickHandler:i}=t.useContext(r.WidgetControllerContext),l=t.useCallback((t=>{var n,l;if(e.E(i)||!t.cta)return;const o={id:E(t.cta.link,"id"),label:null===(n=t.leftContent.text)||void 0===n?void 0:n.info,name:E(t.cta.link,"name"),icon:{id:(null===(l=t.cta.metaInfo)||void 0===l?void 0:l.ctaImage)||""},cta:{type:t.cta.type}};i(void 0,{quickAction:{actionButton:o},action:t.cta.type||x,task:{id:E(t.cta.link,"id"),name:E(t.cta.link,"name")}})}),[i]);return u.default.createElement(y,null,u.default.createElement(T,null,n.map(((t,i)=>u.default.createElement(A,{key:t.leftContent.text.info,row:t,isLast:i===n.length-1,isFirst:0===i,onClick:()=>!e.E(l)&&l(t)})))))};exports.ANALYTICS_OBJECT_NAMES={CLICK_OBJECT_VALUE:"click-qr-menu-item",ITEM_HANDLER:"UPDATE_CROSS_SELL_ITEM_HANDLER",ITEM_CUSTOMISE_HANDLER:"UPDATE_CROSS_SELL_CUSTOMIZE_ITEM_HANDLER"},exports.TextContentCard=w,exports.getTextContentLayoutCards=(t,e,n,i,l)=>(null==t?void 0:t.textContentWidgets)&&t.textContentWidgets.length>0?[u.default.createElement(w,{key:`text-content-${l}`,textContentWidgets:t.textContentWidgets})]:[];
//# sourceMappingURL=TextContentLayoutCard-CagkP-LP.js.map
