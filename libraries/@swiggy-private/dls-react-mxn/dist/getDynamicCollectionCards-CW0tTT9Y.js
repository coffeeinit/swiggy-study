"use strict";var e=require("react"),t=require("./index.es-CVBgIZoZ.js"),i=require("./index.es-Do6iX_zf.js"),l=require("@swiggy-private/dls-web-core/dist/components/Text"),o=require("@swiggy-private/dls-web-core/dist/components/Image"),n=require("styled-components"),a=require("./WidgetControllerContext-B2xWjpQh.js"),r=require("./DeviceContext-1WlwRjZF.js");require("./RouterContext-DLx4w1Wq.js");var d=require("./OnceStart-DyuE4rzx.js"),s=require("@swiggy-private/dls-web-common/dist/constants/FontMap"),c=require("@swiggy-private/dls-web-core/dist/components/GridContainer/types"),u=require("./ImageInfo-BMkErKw7.js");function m(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var g=m(e),v=m(n);const p="impression-blog-collection-card",b="click-blog-collection-card",h="dynamic-collection-card",y="dynamic-collection-content",f="dynamic-collection-meta-dot",x="dynamic-collection-description",E="V2.heading2.neutral.bold",$="V2.body1.neutral.bold",C="V2.overline.neutral.medium",S="V2.caption.neutral.medium",T="text_inverse_High_Emphasis",w=341,j=226,I=6,M=4,O=1.5,k=1,A=(e,i,l)=>{var o,n,a,r,d;const s=null!==(n=null===(o=i.analytics)||void 0===o?void 0:o.extraFields)&&void 0!==n?n:null==l?void 0:l.extraFields;return{action:e,value:null==l?void 0:l.cardPosition,label:(null===(a=i.analytics)||void 0===a?void 0:a.objectValue)||i.title,category:(null===(r=i.analytics)||void 0===r?void 0:r.screenName)||(null==l?void 0:l.screenName),context:null===(d=i.analytics)||void 0===d?void 0:d.context,extraParams:t.E(s)?void 0:JSON.stringify(s)}},P=v.default.a`
    position: relative;
    display: block;
    width: ${({$isMobile:e})=>e?j:w}px;
    min-width: ${({$isMobile:e})=>e?j:w}px;
    aspect-ratio: ${"341 / 398"};
    margin-right: ${({$itemSpacing:e})=>e||0}px;
    border-radius: ${({theme:e,$isMobile:t})=>t?e.cornerRadius.xSmall:e.cornerRadius.small};
    overflow: hidden;
    background-color: ${({theme:e})=>e.colors[e.colorMode].background_Secondary};
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
`,V=v.default(o.Image)`
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
    user-select: none;
`,_=v.default.div`
    position: absolute;
    inset: 21% 0 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: ${({theme:e,$isMobile:t})=>t?`0 ${e.spacing.small} ${e.spacing.medium}`:`0 ${e.spacing.large} ${e.spacing.xLarge}`};
    background: ${({theme:e})=>`linear-gradient(180deg, transparent 0%, ${e.colors[e.colorMode].background_inverse_Primary} 64.3%)`};
`,q=v.default.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme:e,$isMobile:t})=>t?e.spacing.xSmall:e.spacing.x7};
`,D=v.default.div`
    display: flex;
    align-items: center;
    gap: ${({theme:e,$isMobile:t})=>t?e.spacing.xSmall:e.spacing.small};
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
`,G=v.default.span`
    flex-shrink: 0;
    width: ${({$isMobile:e})=>e?M:I}px;
    height: ${({$isMobile:e})=>e?M:I}px;
    border-radius: 50%;
    background-color: ${({theme:e})=>e.colors[e.colorMode].text_inverse_disabled};
`,N=v.default.div`
    margin-top: ${({theme:e,$isMobile:t})=>t?e.spacing.xSmall:e.spacing.small};
    padding-top: ${({theme:e,$isMobile:t})=>t?e.spacing.xSmall:e.spacing.small};
    border-top: ${({$isMobile:e})=>e?k:O}px solid
        ${({theme:e,$color:t})=>e.colors[e.colorMode][t]};
`,R={0:"empty"},F=["background","padding","cornerRadius","pillBackgroundColor","pillTextColor"],L=(e,t,i)=>{var l;return null!==(l=e[t])&&void 0!==l?l:e[i]},z=(e,i)=>t.E(e)?i:s.FONT_TYPOGRAPHY_MAP[e]?s.FONT_TYPOGRAPHY_MAP[e]:e,B=(e,t)=>{switch(e){case c.GridType.CAROUSEL:return c.GridType.CAROUSEL;case c.GridType.GRID:return c.GridType.GRID;default:return t}},H=e=>{var i,l;const{layout:o,carouselConfig:n,showScrollIndicator:a,disableEntranceAnimation:r,scrollIndicatorConfig:d}=e,s=null==o?void 0:o.autoScrollConfig,c=void 0!==(null==s?void 0:s.isScrollEnabled)?!s.isScrollEnabled:null==n?void 0:n.disableAutoscroll,u=null!==(i=null==s?void 0:s.autoScrollDuration)&&void 0!==i?i:null==n?void 0:n.scrollTime,m=null!==(l=(e=>{if(t.E(e))return;const i=F.reduce(((i,l)=>{const o=e[l];return t.E(o)?i:Object.assign(Object.assign({},i),{[l]:o})}),{});return t.E(i)?void 0:i})(d))&&void 0!==l?l:null==n?void 0:n.scrollIndicatorConfig,g=null!=a?a:null==n?void 0:n.showScrollIndicator,v=null!=r?r:null==n?void 0:n.disableEntranceAnimation,p=Object.assign(Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({},n),void 0!==u?{scrollTime:u}:{}),void 0!==c?{disableAutoscroll:c}:{}),void 0!==g?{showScrollIndicator:g}:{}),void 0!==v?{disableEntranceAnimation:v}:{}),t.E(m)?{}:{scrollIndicatorConfig:m});return t.E(p)?void 0:p},W=({collection:o,analyticsVal:n,itemSpacing:s,style:c,containerPadding:m})=>{var v,w,j,I;const M=e.useRef(null),{sdk:O,clickAnalytics:k,impressionAnalytics:R}=e.useContext(a.WidgetControllerContext),{isMobile:F}=e.useContext(r.DeviceContext),L=F?S:C,B=z(o.titleFontName,F?$:E),H=o.titleColor||"text_Button_Tertiary",W=(null===(w=null===(v=o.accessibility)||void 0===v?void 0:v.altText)||void 0===w?void 0:w.trim())||(null===(j=o.title)||void 0===j?void 0:j.trim()),U=!t.E(o.author),Y=!t.E(o.updatedAtText);e.useEffect((()=>{const e=M.current;e&&((null==c?void 0:c.width)&&(e.style.width=u.getDimensionValue(e.style,c.width,m),e.style.minWidth=e.style.width),(null==c?void 0:c.height)&&(e.style.height=u.getDimensionValue(e.style,c.height,m),e.style.minHeight=e.style.height))}),[c,m]);const J=e.useCallback((()=>{var e;t.E(k)||k(A((null===(e=o.analytics)||void 0===e?void 0:e.clickObjectName)||b,o,n))}),[k,o,n]),K=e.useCallback((()=>{var e;t.E(R)||R(A((null===(e=o.analytics)||void 0===e?void 0:e.impressionObjectName)||p,o,n))}),[R,o,n]),Q=e.useCallback((e=>{var l;const n=null===(l=o.cta)||void 0===l?void 0:l.link;if(e.preventDefault(),J(),!O||t.E(n))return;const a={type:i.L.DEEPLINK,link:n};O.navigateToScreen(a).catch((()=>{}))}),[o.cta,J,O]);return g.default.createElement(d.ElementObserver,{onViewEnter:K},g.default.createElement(P,{ref:M,href:null===(I=o.cta)||void 0===I?void 0:I.link,onClick:Q,"aria-label":W,"data-testid":h,$isMobile:F,$itemSpacing:s},g.default.createElement(V,{cloudinaryId:o.imageUrl,fallbackCloudinaryId:o.fallbackImageUrl,alt:W,fit:"cover"}),g.default.createElement(_,{$isMobile:F,"data-testid":y},g.default.createElement(q,{$isMobile:F},!t.E(o.title)&&g.default.createElement(l.Text,{asElement:"h3",clearDefaultMargin:!0,variant:B,maxLines:2,color:H},o.title),(U||Y)&&g.default.createElement(D,{$isMobile:F},U&&g.default.createElement(l.Text,{variant:L,color:T},`By ${o.author}`),U&&Y&&g.default.createElement(G,{$isMobile:F,"aria-hidden":"true","data-testid":f}),Y&&g.default.createElement(l.Text,{variant:L,color:T},o.updatedAtText))),!t.E(o.description)&&g.default.createElement(N,{$isMobile:F,$color:H,"data-testid":x},g.default.createElement(l.Text,{variant:L,maxLines:3,color:T},o.description)))))};var U=g.default.memo(W);exports.DynamicCollectionCard=W,exports.getDynamicCollectionCards=({collections:e,analyticsVal:t,itemSpacing:i,style:l,containerPadding:o})=>(null==e?void 0:e.length)?e.map(((e,n)=>{var a;return g.default.createElement(U,{key:`${(null===(a=e.analytics)||void 0===a?void 0:a.objectValue)||e.title||"collection"}-${n}`,collection:e,analyticsVal:Object.assign(Object.assign({},t),{cardPosition:n+1}),itemSpacing:i,style:l,containerPadding:o})})):[],exports.mapGridWidgetToGridContainerProps=e=>{var i,l;const{header:o,layout:n,titleTextVariant:a,subtitleTextVariant:r,titleAs:d,titleColor:s,subtitleColor:c,gridType:u,spaceBetweenTitleAndSubtitle:m}=e,g=null==o?void 0:o.headerStyling,v=H(e);return Object.assign({titleTextVariant:z(null==g?void 0:g.titleFontName,a),subtitleTextVariant:z(null==g?void 0:g.subtitleFontName,r),titleAs:d,titleColor:null!==(i=null==g?void 0:g.titleColor)&&void 0!==i?i:s,subtitleColor:null!==(l=null==g?void 0:g.subtitleColor)&&void 0!==l?l:c,gridType:B(null==n?void 0:n.displayStyle,u),spaceBetweenTitleAndSubtitle:(p=null==g?void 0:g.subtitleTopPadding,b=m,t.E(b)?void 0!==p?R[p]:void 0:b)},t.E(v)?{}:{carouselConfig:v});var p,b},exports.normalizeGridWidgetHeader=e=>{if(t.E(e))return;const i=L(e,"headerIconId","headerImageId"),l=L(e,"headerIconSize","headerImageSize");return i===e.headerIconId&&l===e.headerIconSize?e:Object.assign(Object.assign(Object.assign({},e),t.E(i)?{}:{headerIconId:i}),t.E(l)?{}:{headerIconSize:l})};
//# sourceMappingURL=getDynamicCollectionCards-CW0tTT9Y.js.map
