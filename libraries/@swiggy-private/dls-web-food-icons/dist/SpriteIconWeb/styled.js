'use strict';

var styled = require('styled-components');

function _interopDefaultCompat (e) { return e && typeof e === 'object' && 'default' in e ? e : { default: e }; }

var styled__default = /*#__PURE__*/_interopDefaultCompat(styled);

const StyledSprite = styled__default.default("svg")(({ theme, strokeColor, fillColor }) => ({
    "--fill-color": fillColor ? theme.colors[theme.colorMode][fillColor] : "",
    "--stroke-color": strokeColor ? theme.colors[theme.colorMode][strokeColor] : "",
    lineHeight: 0,
}));

exports.StyledSprite = StyledSprite;
//# sourceMappingURL=styled.js.map
