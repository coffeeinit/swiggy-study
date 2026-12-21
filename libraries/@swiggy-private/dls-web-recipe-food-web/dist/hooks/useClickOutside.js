"use strict";var e=require("react");exports.useClickOutside=(t,r,n)=>{e.useEffect(()=>{const e=e=>{t.current&&!t.current.contains(e.target)&&n()};return r&&document.addEventListener("mousedown",e),()=>{document.removeEventListener("mousedown",e)}},[r,t,n])};
//# sourceMappingURL=useClickOutside.js.map
