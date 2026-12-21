"use strict";var e=require("react"),t=require("styled-components"),a=require("@swiggy-private/dls-web-core/dist/components/Image"),r=require("@swiggy-private/dls-web-core/dist/components/Text"),i=require("@swiggy-private/dls-web-recipe-common-web/dist/components/helpers");function l(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var o=l(e),n=l(t);const d="19px",s=n.default.div(({theme:e,backgroundImage:t,hideBorderRadius:a})=>({display:"flex",justifyContent:"center",padding:`${e.spacing.small} ${e.spacing.medium}`,backgroundImage:`url(${t})`,backgroundSize:"cover",backgroundPosition:"center",borderBottomLeftRadius:a?0:d,borderBottomRightRadius:a?0:d,height:`calc(21 * ${e.spacing.xxxSmall})`})),c=n.default.div(({theme:e})=>({display:"flex",alignItems:"center",gap:e.spacing.xxxSmall}));n.default(a.Image)(({theme:e})=>({display:"flex",alignItems:"center",height:e.spacing.small,width:e.spacing.small}));const g=n.default(r.Text)`
    && {
        color: ${({customTitleColor:e})=>e||"#205443"}; /* TODO: add this color variant in dls then change here */
    }

    img {
        vertical-align: -8px;
        margin: 0 2px;
    }
`;var m=e.memo(({title:e,backgroundImage:t,titleColor:a,hideBorderRadius:r,titleVariant:l="V2.overline.neutral.bold"})=>o.default.createElement(s,{backgroundImage:t,hideBorderRadius:r},o.default.createElement(c,null,o.default.createElement(g,{variant:l,maxLines:1,color:a,customTitleColor:a},i.replaceText(e,"logo",!0)))));exports.EarnedCard=m;
//# sourceMappingURL=EarnedCard-0p-rPBRX.js.map
