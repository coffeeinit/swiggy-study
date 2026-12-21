export const FALLBACK_CROSS_SELL_RESTAURANT_INTRO_LOTTIE_URL =
    "portal/static-assets/lotties/cross-sell-mro-intro.json?initial=135&final=136";
// The intro lottie runs 136 frames; reveal the name ~85% through so it lands as the headline finishes.
export const RESTAURANT_NAME_REVEAL_FRAME = 116;
export const HEADER_BACKGROUND_IMAGE_ID = "MRO/SuggestedCart/StripBG.png";
export const HEADER_HEIGHT = "63px";
export const PRICING_WIDTH = "41px";
export const DEFAULT_RESTAURANT_NAME_VARIANT = "V2.body2.neutral.medium";
export const DEFAULT_RESTAURANT_NAME_COLOR = "text_Highest_Emphasis";
export const DEFAULT_ITEM_TEXT_VARIANT = "V2.body2.neutral.medium";
export const DEFAULT_ITEM_TEXT_COLOR = "text_High_Emphasis";

// 16px tall at the lottie's native 235:28 aspect ratio, so it scales without stretching.
export const INTRO_LOTTIE_WIDTH = "150px";
export const INTRO_LOTTIE_HEIGHT = "16px";
export const SHIMMER_LINE_HEIGHT = "20px";

export const RESTAURANT_NAME_REVEAL_DURATION_MS = 300;
export const RESTAURANT_NAME_REVEAL_EASING = "cubic-bezier(0.333, 0, 0.667, 1)";
// Positive so the name starts below its resting place and rises into it.
export const RESTAURANT_NAME_REVEAL_OFFSET = "8px";

export const ITEM_ROW_REVEAL_DURATION_MS = 400;

export const ITEM_IMAGE_WIDTH = "42px";
export const ITEM_IMAGE_HEIGHT = "50px";
export const ITEM_IMAGE_CLOUDINARY_HEIGHT = 56 * 2;

export const ADD_BUTTON_WIDTH = "64px";
export const ADD_BUTTON_HEIGHT = "28px";
export const ADD_BUTTON_BORDER_WIDTH = "1px";
// No theme tokens exist for these design-specified gradients.
export const ADD_BUTTON_BACKGROUND_GRADIENT = "linear-gradient(111deg, #EAFFF7 13.03%, #FFF 94.28%);";
export const ADD_BUTTON_TEXT_VARIANT = "V2.body2.neutral.bold";
export const ADD_BUTTON_TEXT_COLOR = "positive";

// Outside the 0-based carousel indices, so the portal id never clashes with a CrossSellM2Item half card.
export const ITEM_DETAILS_BS_CONTAINER_INDEX = -1;
export const ITEM_IMAGE_ARIA_LABEL = "{0}, tap for more details";
export const ITEM_TITLE_ARIA_LABEL = "{0}, tap for more details";

export const SHIMMER_RESTAURANT_NAME_WIDTH = "160px";
export const SHIMMER_PRICE_WIDTH = "48px";

export const RESTAURANT_NAME_WIDTH = "200px";
