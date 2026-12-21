"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var e=require("react");exports.default=function(r,t){const u=e.useRef();e.useEffect(()=>{u.current=r},[r]),e.useEffect(()=>{if(null!==t){const e=setInterval(function(){var e;null===(e=u.current)||void 0===e||e.call(u)},t);return()=>clearInterval(e)}return()=>{}},[t])};
//# sourceMappingURL=useInterval.js.map
