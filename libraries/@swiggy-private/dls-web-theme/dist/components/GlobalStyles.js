"use strict";function e(e){if(e&&"object"==typeof e&&"default"in e)return e;var t=Object.create(null);return e&&Object.keys(e).forEach(function(r){if("default"!==r){var o=Object.getOwnPropertyDescriptor(e,r);Object.defineProperty(t,r,o.get?o:{enumerable:!0,get:function(){return e[r]}})}}),t.default=e,Object.freeze(t)}const t=e(require("styled-components")).createGlobalStyle`
      body, html {
        background: ${e=>e.theme.colors[e.theme.colorMode].background_Primary}
      }
  `;exports.GlobalStyles=t;
//# sourceMappingURL=GlobalStyles.js.map
