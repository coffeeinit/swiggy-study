"use strict";var e=require("react"),t=require("@swiggy-private/js-utils"),a=require("@swiggy-private/dls-web-core/dist/components/Text"),r=require("./components/SwiggyOne/constants/index.js"),o=require("styled-components");function s(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=s(e),i=s(o);const l=o.keyframes`
    0%, 100% {
        transform: translateX(0);
    }
    20% {
        transform: translateX(-4px);
    }
    40% {
        transform: translateX(4px);
    }
    60% {
        transform: translateX(-3px);
    }
    80% {
        transform: translateX(3px);
    }
`,d=i.default.div`
    width: 100%;
    background: ${({theme:e})=>e.colors[e.colorMode].background_Primary};
    padding-bottom: ${({theme:e})=>e.spacing.small};
`,m=i.default.div`
    position: relative;
    padding: ${({theme:e})=>e.spacing.small};
    background: ${({theme:e})=>e.colors[e.colorMode].primary_Sub};
    border-radius: ${({theme:e})=>e.cornerRadius.small};
    margin: auto ${({theme:e})=>e.spacing.small};
    animation: ${({shouldPlayAnimation:e})=>e?o.css`
                  ${l} ${"0.4s"} forwards;
              `:"none"};
    transform: translate3d(0, 0, 0);

    ::before {
        content: "";
        position: absolute;
        display: block;
        left: 6%;
        top: -10%;
        width: 17px;
        height: 17px;
        transform: rotate(45deg);
        background: ${({theme:e})=>e.colors[e.colorMode].primary_Sub};
        border-radius: ${({theme:e})=>e.cornerRadius.xxxSmall};
    }
`;var u=e.memo(({text:o,shouldPlayAnimation:s=!1})=>{const i=e.useMemo(()=>(o||"").replace(/<s(.*?)s> /g,""),[o]);return t.isEmpty(o)?null:n.default.createElement(d,null,n.default.createElement(m,{"aria-label":i,"data-testid":r.WIDGET_DATA_TEST_IDS.TOOLTIP_CONTAINER,shouldPlayAnimation:!t.isEmpty(s)},n.default.createElement(a.Text,{variant:"V2.body3.neutral.medium",color:"text_High_Emphasis","data-testid":r.WIDGET_DATA_TEST_IDS.TOOLTIP_TEXT,dangerouslySetInnerHTML:{__html:o}})))});exports.Tooltip=u;
//# sourceMappingURL=Tooltip-BPr_QyOx.js.map
