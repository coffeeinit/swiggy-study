"use strict";var e=require("react"),t=require("./index.es-CVBgIZoZ.js"),i=require("@swiggy-private/dls-web-core/dist/components/Image"),n=require("@swiggy-private/dls-web-core/dist/components/Text"),o=require("./useMenuItemClick-Cs7Xluaf.js"),a=require("styled-components"),l=require("./WidgetController/widgets/FABWidget/type.js"),r=require("./WidgetControllerContext-B2xWjpQh.js");function A(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}require("./DeviceContext-1WlwRjZF.js"),require("./RouterContext-DLx4w1Wq.js");var s=A(e),T=A(a);const E=a.keyframes`
    from {
        transform: translateY(100px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`,d=a.keyframes`
    from {
        transform: translateY(0);
        opacity: 1;
    }
    to {
        transform: translateY(55px);
        opacity: 0;
    }
`,u=T.default.button`
    position: absolute;
    bottom: ${e=>e.buttonBottom};
    ${e=>e.placement===l.FABWidgetPlacement.BOTTOM_RIGHT?`right: ${e.buttonHorizontal};`:`left: ${e.buttonHorizontal};`}
    display: flex;
    justify-content: center;
    align-items: center;
    background: transparent;
    width: 16vw;
    height: 16vw;
    max-width: ${e=>e.DEFAULT_SIZE};
    max-height: ${e=>e.DEFAULT_SIZE};
    border-radius: 50%;
    z-index: ${o.DEFAULT_DATA.DEFAULT_Z_INDEX.BUTTON};
    opacity: 0;
    animation: ${E} ${e=>e.animationDuration}s ease-out 1s forwards;
    outline: none;
    padding: 0;
    transition: all ${o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION}s ease-out;
    border: 1px solid ${({theme:e})=>e.colors[e.colorMode].border_Tertiary};

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
            296deg,
            ${({theme:e})=>e.colors[e.colorMode].text_High_Emphasis} 14.078%,
            ${({theme:e})=>e.colors[e.colorMode].background_inverse_Primary} 87.59%
        );
        border-radius: 50%;
        z-index: 0;
    }
`,c=T.default.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 0;
    position: relative;
    z-index: 1;
`,D=T.default.div`
    position: absolute;
    bottom: ${e=>e.menuBottom};
    ${e=>e.placement===l.FABWidgetPlacement.BOTTOM_RIGHT?`right: ${e.menuHorizontal};`:`left: ${e.menuHorizontal};`}
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: flex-start;
    background-color: ${({theme:e})=>e.colors[e.colorMode].background_Primary};
    width: ${e=>e.menuWidth};
    max-height: ${e=>e.menuMaxHeight};
    border-radius: ${({theme:e})=>e.cornerRadius.large};
    z-index: ${o.DEFAULT_DATA.DEFAULT_Z_INDEX.MENU};
    overflow: hidden auto;
    visibility: ${e=>e.isOpen?"visible":"hidden"};
    animation: ${e=>e.isOpen?E:d}
        ${e=>e.isOpen?e.animationDuration:e.animationDurationClose}s
        ease-out forwards;
    transition: all ${o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION}s ease-out;
    border: 1px solid ${({theme:e})=>e.colors[e.colorMode].background_inverse_Primary};

    &::-webkit-scrollbar {
        display: none;
    }
`,m=T.default.button`
    display: flex;
    align-items: center;
    padding: ${({theme:e})=>e.spacing.small} ${({theme:e})=>e.spacing.medium};
    gap: ${({theme:e})=>e.spacing.small};
    width: 100%;
    min-height: ${o.DEFAULT_DATA.DEFAULT_SIZE.EACH_ITEM_HEIGHT};
    background-color: ${({theme:e})=>e.colors[e.colorMode].background_inverse_Primary};
    border: none;
    outline: none;
    border-bottom: ${({isLast:e,theme:t})=>e?"none":`0.001px solid ${t.colors[t.colorMode].border_Inverse_Secondary}`};
    transition: all ${o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION}s ease-out;
`,_=T.default.div`
    position: fixed;
    inset: 0;
    background: rgb(0 0 0 / 50%);
    z-index: ${o.DEFAULT_DATA.DEFAULT_Z_INDEX.OVERLAY};
    visibility: visible;
    opacity: 1;
    transition: opacity ${o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION}s ease-out;
`,L=({item:e,index:a,totalItems:l,onClick:r,style:A})=>{var T;const E=o.getIconUrl((null===(T=e.icon)||void 0===T?void 0:T.id)||""),d=a===l-1;return s.default.createElement(m,{key:e.id,onClick:()=>r(e),style:A,role:"menuitem","aria-label":e.label,"data-testid":o.DEFAULT_DATA.DATA_TEST_IDS.MENU_ITEM,isLast:d},!t.E(E)&&s.default.createElement(i.Image,{src:E,alt:e.label,cloudinaryHeight:2*o.DEFAULT_DATA.DEFAULT_SIZE.SMALL,cloudinaryWidth:2*o.DEFAULT_DATA.DEFAULT_SIZE.SMALL,height:String(o.DEFAULT_DATA.DEFAULT_SIZE.SMALL),width:String(o.DEFAULT_DATA.DEFAULT_SIZE.SMALL)}),s.default.createElement(n.Text,{variant:"V2.body1.neutral.regular",color:"text_inverse_Highest_Emphasis",maxLines:1,textAlign:"left"},e.label))};var U=s.default.memo((({items:a=[],ctaLabel:A=o.DEFAULT_DATA.DEFAULT_VALUES.CTA_LABEL,ctaIcon:T,closeIcon:E,listContainerStyle:d,listItemStyle:m,style:U,placement:I=o.DEFAULT_DATA.DEFAULT_VALUES.PLACEMENT,mode:g=o.DEFAULT_DATA.DEFAULT_VALUES.MODE,animationDuration:F=o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION,animationDurationClose:b=o.DEFAULT_DATA.DEFAULT_VALUES.ANIMATION_DURATION_CLOSE,accessibility:S=o.DEFAULT_DATA.DEFAULT_VALUES.ACCESSIBILITY})=>{const{clickHandler:p}=e.useContext(r.WidgetControllerContext),[h,M]=e.useState(!1),f=e.useMemo((()=>g===l.FABWidgetMode.SINGLE),[g]),y=e.useMemo((()=>f?a[0]:null),[f,a]),x=o.useMenuItemClick({clickHandler:p,placement:I,setIsMenuOpen:M}),N=e.useCallback((()=>{M(!1)}),[]),O=e.useCallback((()=>{a.length<1||(f&&y&&!t.E(y)?x(y):M(!h))}),[a.length,f,y,h,x]),$=e.useMemo((()=>o.getMainIconUrl({isMenuOpen:h,closeIcon:E,isSingleItem:f,singleItem:y,ctaIcon:T})),[h,E,f,y,T]),C=e.useMemo((()=>o.getMainIconAlt({isMenuOpen:h,accessibility:S,isSingleItem:f,singleItem:y})),[h,S,f,y]),v=e.useMemo((()=>o.getButtonLabel({isMenuOpen:h,isSingleItem:f,singleItem:y,ctaLabel:A})),[h,f,y,A]);if(t.E(a))return null;const{menuBottom:k,buttonBottom:H}=o.getPositionValues();return s.default.createElement(s.default.Fragment,null,h?s.default.createElement(_,{onClick:N}):null,s.default.createElement(u,{onClick:O,role:"button",tabIndex:0,style:U,placement:I,animationDuration:F,DEFAULT_SIZE:o.DEFAULT_DATA.DEFAULT_SIZE.LARGE,disabled:a.length<1,"aria-label":S.altTextCta,"data-testid":o.DEFAULT_DATA.DATA_TEST_IDS.CONTAINER,buttonBottom:H,buttonHorizontal:o.DEFAULT_DATA.DEFAULT_POSITION.BUTTON_HORIZONTAL,id:o.DEFAULT_DATA.DEFAULT_VALUES.BUTTON_ID},s.default.createElement(c,null,t.E($)?null:s.default.createElement(i.Image,{src:$,alt:C,cloudinaryHeight:2*o.DEFAULT_DATA.DEFAULT_SIZE.SMALL,cloudinaryWidth:2*o.DEFAULT_DATA.DEFAULT_SIZE.SMALL,height:String(o.DEFAULT_DATA.DEFAULT_SIZE.SMALL),width:String(o.DEFAULT_DATA.DEFAULT_SIZE.SMALL)}),h?null:s.default.createElement(n.Text,{variant:"V2.caption.neutral.bold",color:"text_inverse_Highest_Emphasis"},v))),g===l.FABWidgetMode.MULTIPLE?s.default.createElement(D,{isOpen:h,style:d,animationDuration:F,animationDurationClose:b,role:"menu","aria-label":S.altText,"data-testid":o.DEFAULT_DATA.DATA_TEST_IDS.MENU,menuBottom:k,menuHorizontal:o.DEFAULT_DATA.DEFAULT_POSITION.MENU_HORIZONTAL,placement:I,menuWidth:o.DEFAULT_DATA.DEFAULT_SIZE.MENU_WIDTH,menuMaxHeight:o.DEFAULT_DATA.DEFAULT_SIZE.MENU_MAX_HEIGHT,id:o.DEFAULT_DATA.DEFAULT_VALUES.CONTAINER_ID},a.map(((e,t)=>s.default.createElement(L,{key:e.id,item:e,index:t,totalItems:a.length,onClick:x,style:m})))):null)}));exports.FABWidget=U;
//# sourceMappingURL=FABWidget-DaWFrPK5.js.map
