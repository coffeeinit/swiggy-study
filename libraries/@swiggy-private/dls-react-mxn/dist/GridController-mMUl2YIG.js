"use strict";var e=require("react"),r=require("@swiggy-private/dls-web-icons/dist/SpriteIconWeb"),t=require("styled-components");function l(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var n=l(e),i=l(t);const o="click here to move next",a="click here to move previous",c=i.default.div((({theme:e})=>({display:"flex",position:"absolute",right:e.spacing.medium}))),u=i.default.div((({theme:e})=>({borderRadius:"100%",height:"34px",padding:`${e&&e.spacing?e.spacing.xSmall:"0px"} ${e&&e.spacing?e.spacing.xSmall:"0px"} ${e&&e.spacing?e.spacing.xxSmall:"0px"}`,background:e.colors[e.colorMode].border_Secondary}))),d=i.default.button`
    background-color: transparent;
    border: none;
    cursor: pointer;
    display: inline;
    margin: 0;
    padding: 0;

    &:active,
    &:focus,
    &:hover {
        outline: none;
    }

    ${e=>e.disabled&&"opacity: 0.5;"}
`,s=i.default(u)`
    margin-right: ${({theme:e})=>e.spacing.small};
`;var v=e.memo((function(t){const{containerRef:l,observerThreshold:i=.9}=t,[v,f]=e.useState(!0),[m,h]=e.useState(!1),p=e.useRef(null),b=e.useRef(null),g=e.useRef(150),E=e.useRef(0),C=e.useCallback((()=>{l.current&&(E.current+=g.current,l.current.scroll({left:E.current,behavior:"smooth"}))}),[l]),x=e.useCallback((()=>{l.current&&E.current>0&&(E.current-=g.current,l.current.scroll({left:E.current,behavior:"smooth"}))}),[l]),k=e.useCallback((e=>{e.forEach((e=>{e.isIntersecting?h(!0):h(!1)}))}),[]),S=e.useCallback((e=>{e.forEach((e=>{e.isIntersecting?f(!0):f(!1)}))}),[]);return e.useEffect((()=>{var e,r,t,n,o,a,c,u;void 0!==window&&void 0!==IntersectionObserver&&(null===(r=null===(e=l.current)||void 0===e?void 0:e.firstElementChild)||void 0===r?void 0:r.lastElementChild)&&(null===(n=null===(t=l.current)||void 0===t?void 0:t.firstElementChild)||void 0===n?void 0:n.firstElementChild)&&(p.current=new IntersectionObserver(k,{root:null,rootMargin:"0px",threshold:[i]}),p.current.observe(null===(a=null===(o=l.current)||void 0===o?void 0:o.firstElementChild)||void 0===a?void 0:a.lastElementChild),b.current=new IntersectionObserver(S,{root:null,rootMargin:"0px",threshold:[i]}),b.current.observe(null===(u=null===(c=l.current)||void 0===c?void 0:c.firstElementChild)||void 0===u?void 0:u.firstElementChild),g.current=(l.current.clientWidth||150)/2)}),[l,S,k,i]),n.default.createElement(c,{"data-testid":"grid-controller"},n.default.createElement(d,{onClick:x,"aria-label":a,disabled:v},n.default.createElement(s,null,n.default.createElement(r.SpriteIconWeb,{iconName:"arrowBack16"}))),n.default.createElement(d,{onClick:C,"aria-label":o,disabled:m},n.default.createElement(u,null,n.default.createElement(r.SpriteIconWeb,{iconName:"arrowFront16"}))))}));exports.GridController=v;
//# sourceMappingURL=GridController-mMUl2YIG.js.map
