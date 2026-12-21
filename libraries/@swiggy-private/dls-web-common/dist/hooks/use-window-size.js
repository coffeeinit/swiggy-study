"use strict";var e=require("react");exports.useWindowSize=()=>{const[i,t]=e.useState({width:void 0,height:void 0});return e.useEffect(()=>{function e(){t({width:window.innerWidth,height:window.innerHeight})}return window.addEventListener("resize",e),e(),()=>window.removeEventListener("resize",e)},[]),i};
//# sourceMappingURL=use-window-size.js.map
