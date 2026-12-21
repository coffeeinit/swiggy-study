"use strict";function e(e){return e&&"object"==typeof e&&"default"in e?e:{default:e}}var o=e(require("styled-components"));const t=o.default.div`
    @media (prefers-color-scheme: dark) {
        display: none;
    }
    html.dark &,
    body.dark & {
        display: none;
    }
`,d=o.default.div`
    @media (prefers-color-scheme: light) {
        display: none;
    }
    html.light &,
    body.light & {
        display: none;
    }
`;exports.ShowDarkMode=d,exports.ShowLightMode=t;
//# sourceMappingURL=styles.js.map
