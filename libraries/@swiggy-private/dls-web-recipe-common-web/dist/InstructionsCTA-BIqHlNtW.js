"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Image"),o=require("@swiggy-private/dls-web-core/dist/components/Tooltip"),r=require("@swiggy-private/js-utils"),l=require("styled-components");function i(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=i(e),a=i(o),d=i(l);const s=d.default.div`
    display: flex;
    gap: ${({theme:e})=>e.spacing.xSmall};
    margin-left: ${({theme:e})=>e.spacing.large};
`,c=d.default.div`
    position: relative;
`,u=d.default.div`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${({theme:e})=>e.spacing.x3};
    box-sizing: border-box;
    height: 32px;
    border: 1px solid ${e=>e.theme.colors[e.theme.colorMode].border_Tertiary};
    border-radius: ${e=>e.theme.cornerRadius.xxSmall};
    background: ${e=>e.theme.colors[e.theme.colorMode][e.backgroundColor]||e.theme.colors[e.theme.colorMode].background_Primary};
    cursor: pointer;
`,m=d.default.div`
    position: absolute;
    left: 50%;
    transform: translate(-50%, 4px);
    width: 200px;
    z-index: ${({theme:e})=>e.elevation[e.colorMode].halfcards_And_Popups.zIndex};
`,p="16px";var f=n.default.memo(({instructions:l,onCTAClick:i,tooltipConfig:d})=>{const[f,g]=e.useState(!0),{canShow:h=!1,text:x="",direction:y="up"}=d||{};return r.isEmpty(l)?null:n.default.createElement(s,null,l.map(e=>{const{icon:l,title:d,type:s}=e;return r.isEmpty(l)?null:n.default.createElement(c,{key:s},n.default.createElement(u,{onClick:e=>i(e,s)},n.default.createElement(t.Image,{cloudinaryId:l,alt:d,height:p,width:p})),h&&f&&n.default.createElement(m,null,n.default.createElement(a.default,{direction:y,text:x,onClose:()=>g(!1),elementType:o.TooltipElementType.LEFT_ASSET_NONE})))}))});exports.InstructionsCTA=f;
//# sourceMappingURL=InstructionsCTA-BIqHlNtW.js.map
