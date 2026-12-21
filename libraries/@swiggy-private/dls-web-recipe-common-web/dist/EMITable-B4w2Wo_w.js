"use strict";var e=require("react"),t=require("@swiggy-private/dls-web-core/dist/components/Text"),l=require("@swiggy-private/dls-web-core/dist/components/Button"),a=require("styled-components"),r=require("@swiggy-private/dls-web-icons/dist/GenericIconWeb"),n=require("@swiggy-private/dls-web-icons/dist/web/generic/tickFilled/20"),i=require("./components/EMICard/types.js"),o=require("@swiggy-private/js-utils"),d=require("./components/EMICard/constants/index.js");function c(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var s=c(e),u=c(a),m=c(n);const f=u.default.div(({theme:e})=>({borderRadius:e.cornerRadius.xSmall,border:`1px solid ${e.colors[e.colorMode].background_Secondary_Alpha}`,marginTop:e.spacing.medium})),E=u.default.table`
    width: 100%;
    border-collapse: collapse;
`,p=u.default.tr`
    &:not(:last-child) {
        border-bottom: 1px solid
            ${({theme:e})=>e.colors[e.colorMode].background_Secondary_Alpha};
    }

    ${e=>e.isHeader&&a.css`
            background-color: ${({theme:e})=>e.colors[e.colorMode].background_Tertiary};
        `}
`,g=u.default.th(({theme:e})=>({padding:e.spacing.small,textAlign:"left","&:first-child":{borderTopLeftRadius:e.cornerRadius.xSmall},"&:last-child":{borderTopRightRadius:e.cornerRadius.xSmall}})),x=u.default.td(({theme:e,reducedPadding:t=!1})=>({padding:`${e.spacing.small} 10px ${e.spacing.small} ${e.spacing.small}`,verticalAlign:"top",paddingBottom:t?e.spacing.xSmall:e.spacing.small})),h=u.default(t.Text)`
    text-decoration: line-through;
    margin-right: ${({theme:e})=>e.spacing.xxxSmall};
`,b=u.default.div`
    display: flex;
    flex-direction: row;
`,_=u.default.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-direction: row;

    > * + * {
        margin-left: ${({theme:e})=>e.spacing.medium};
    }
`,A=u.default.div`
    position: relative;
    width: 16px;
    height: 16px;
    border-radius: ${({theme:e})=>e.cornerRadius.rounded};
    border: 1.5px solid
        ${({checked:e,theme:t})=>e?t.colors[t.colorMode].background_Primary:t.colors[t.colorMode].border_Secondary};
    cursor: pointer;
    transition: all 0.2s ease-in-out;
    display: inline-flex;
    align-items: center;
    justify-content: center;
`,v="No Cost EMI",S="₹{0}";var y=e.memo(e=>{const{emiPlan:l,index:a,selectionMode:n,isSelected:c,onEmiSelection:u}=e,f=l.emiType===i.EMIType.NO_COST,E=(null==l?void 0:l.tenureDetails)||o.format("₹{0} x {1} months",l.monthlyInstallmentAmount,l.tenure),g=0===l.finalInterestAmount?d.A11Y_LABELS.NO_INTEREST:d.A11Y_LABELS.INTEREST_AMOUNT(l.finalInterestAmount),y=n?{"aria-label":d.A11Y_LABELS.EMI_PLAN_DETAILS(E,g,`₹${l.totalAmountPayable}`,c)}:{};return s.default.createElement(p,Object.assign({onClick:()=>{u(a)}},y),s.default.createElement(x,{reducedPadding:f},s.default.createElement(t.Text,{variant:"V2.overline.neutral.medium",color:"text_High_Emphasis"},E)),s.default.createElement(x,{reducedPadding:f},l.finalInterestAmount<l.totalInterestAmount?s.default.createElement(s.default.Fragment,null,s.default.createElement(b,null,s.default.createElement(h,{variant:"V2.overline.neutral.regular",color:"text_Low_Emphasis"},o.format(S,l.totalInterestAmount)),s.default.createElement(t.Text,{variant:"V2.overline.neutral.medium",color:"text_High_Emphasis",as:"span"},o.format(S,l.finalInterestAmount))),f&&s.default.createElement(t.Text,{variant:"V2.caption.neutral.medium",color:"primary_Accent"},v)):s.default.createElement(t.Text,{variant:"V2.overline.neutral.medium",color:"text_High_Emphasis"},o.format(S,l.totalInterestAmount))),s.default.createElement(x,{reducedPadding:f},s.default.createElement(_,null,s.default.createElement(t.Text,{variant:"V2.overline.neutral.medium",color:"text_High_Emphasis"},o.format(S,l.totalAmountPayable)),n&&s.default.createElement(A,{id:`select-emi-${a}`,checked:c,"aria-label":d.A11Y_LABELS.SELECT_EMI_PLAN(E),role:d.A11Y_ROLES.CHECKBOX,"aria-checked":c},c&&s.default.createElement(r.GenericIcon,{Icon:m.default,fillColor:"primary"})))))});const T=["EMI Plan","Interest","Total Cost"];var I=e.memo(a=>{const{emiPlans:r,selectionMode:n,isSelected:i,onEmiSelection:o,onCardSelection:c,ctaText:u="Confirm & Proceed"}=a,[m,x]=e.useState(null);s.default.useEffect(()=>{i||x(null)},[i]);const h=e.useCallback(e=>{n&&x(t=>t===e?null:(null==c||c(),e))},[c,n]);return s.default.createElement(s.default.Fragment,null,s.default.createElement(f,null,s.default.createElement(E,{role:d.A11Y_ROLES.TABLE,"aria-label":d.A11Y_LABELS.TABLE_DESCRIPTION},s.default.createElement("thead",null,s.default.createElement(p,{isHeader:!0},T.map((e,l)=>s.default.createElement(g,{key:`title-${l}`},s.default.createElement(t.Text,{variant:"V2.overline.neutral.regular",color:"text_Med_Emphasis"},e))))),s.default.createElement("tbody",null,r.map((e,t)=>s.default.createElement(y,{key:`${t}-${e.tenureDetails}`,emiPlan:e,index:t,selectionMode:n,isSelected:m===t,onEmiSelection:h}))))),n&&s.default.createElement(l.Button,{variant:"primary",buttonSize:"medium",isDisabled:null===m,onClick:()=>{null!==m&&(null==o||o(r[m]))}},u))});exports.EMITable=I;
//# sourceMappingURL=EMITable-B4w2Wo_w.js.map
