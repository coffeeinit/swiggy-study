# 2_swiggy_private

## 1. Purpose

This folder has code from the Swiggy food cart and checkout page. A tool rebuilt the code from public source maps (capture date: 19 December 2026). Use it for study only. A private repository does not give permission to copy or use this code.

**Basis of this document:** folder names and file names. The descriptions of function are not verified in the code.

## 2. Limits

- The code does not build or run. There is no `package.json`, build settings or test files.
- Start code (`1_app_code`) and public libraries are not in this folder.
- Links between files (`import` lines) can be broken because the paths changed.
- The capture can be incomplete.

## 3. Structure (2,251 files)

| Folder | Contents | Files |
|---|---|---|
| `logic/` | Cart and checkout behavior | 772 |
| `screens_ui/` | Screen components | 919 |
| `types/` | TypeScript data definitions | 47 |
| `test_ids/` | IDs that tests use to find screen elements | 68 |
| `libraries/@swiggy-private/` | Compiled Swiggy libraries | 445 |

## 4. logic/

| Module | Files | Function | Examples in the module |
|---|---|---|---|
| `cart-client` | 622 | Cart screen and cart actions | `CartMain`, `CartItemRenderer`, `CouponListing`, `BillDetailsRenderer`, `CartActionProvider`, `TurboPayment`, `GroupCartOrder` |
| `checkout-core` | 127 | Common checkout functions | `reducers/Checkout`, `ConfigContext`, `RouteContainer`, `GroupCart`, `UseLocalStorage...` hooks, `newrelic` |
| `checkout-main` | 9 | Primary checkout module | `CheckoutMain`, `CheckoutRouter`, `ContextProvider` |
| `core-utils` | 10 | Small common functions | `ApiHelper`, `Headers`, `BridgeSdk`, `UseOnBack` |
| `payment-client` | 4 | Payment page routes | `PaymentRoutesLazy`, `PaymentRouteFallback` |

## 5. screens_ui/

| Module | Files | Function | Examples in the module |
|---|---|---|---|
| `cart-ui` | 533 | Cart components | `AddressList`, `CartAddItems`, `EmptyCouponPage`, `SelfDeliveryInstruction`, `NoFeeWeekendPopup` |
| `core-ui` | 246 | Common components | `DialogHOC`, `Overlay`, `ToggleSwitch`, `CartShimmer`, `MiniRouter`, `CartTimer` |
| `super-ui` | 140 | Membership components (Swiggy One, Swiggy Black) | `SwiggyOneWidget`, `BlackMembershipWidgets`, `SubscriptionRenewalNudge` |

## 6. types/

| Module | Files | Data |
|---|---|---|
| `cart-types` | 30 | Cart items, delivery speed, banners |
| `checkout-types` | 4 | Routes, carousel, dine-out cart, bill to company |
| `core-types` | 7 | Address, request headers, coupon cards |
| `payment-types` | 6 | Payment, pay later, payment offers |

## 7. test_ids/

`cart-test-ids` (68 files) has test IDs for `cart-client`, `cart-ui` and `super-ui`. It does not have tests.

## 8. libraries/@swiggy-private/

These are compiled files (`dist` or `lib`), not the initial library projects. On 21 December 2026, these names were not on the public npm registry.

| Library | Files | Function (from the name) |
|---|---|---|
| `aatm-nirbhar-ui` | 6 | Image upload component |
| `analytics` | 1 | Event tracking |
| `blaze.js` | 1 | I do not know |
| `dls-react-mxn` | 113 | Widget display and control |
| `dls-web-common` | 27 | Common design system tools |
| `dls-web-core` | 64 | Basic components (button, popup, toast) |
| `dls-web-food-icons` | 29 | Food icons |
| `dls-web-icons` | 68 | General icons and brand logos |
| `dls-web-recipe-common-web` | 91 | Common combined components |
| `dls-web-recipe-do-web` | 24 | Combined components (`do`: I do not know the meaning) |
| `dls-web-recipe-food-web` | 9 | Food combined components |
| `dls-web-theme` | 7 | Colors, fonts and theme |
| `js-fp` | 1 | Functional programming helpers |
| `js-utils` | 2 | General helpers |
| `native-bridge` | 1 | Link between the web page and the mobile app |
| `web-bridge-sdk` | 1 | Web bridge functions |

## 9. Sequence for study

1. `types/`
2. `logic/checkout-main`
3. `logic/checkout-core`
4. `logic/cart-client`
5. `screens_ui/`
