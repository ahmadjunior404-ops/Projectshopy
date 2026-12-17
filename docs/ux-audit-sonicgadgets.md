---
title: "SonicGadgets Storefront UX Audit"
template: ux-audit
version: 1.0.0
status: final
created: "2026-12-16"
updated: "2026-12-16"
sources:
  - Torilo-project/src/App.jsx
  - Torilo-project/src/components/Navbar.jsx
  - Torilo-project/src/components/ProductCard.jsx
  - Torilo-project/src/components/admin/AdminStatsGrid.jsx
  - Torilo-project/src/components/admin/AdminProductsTab.jsx
  - Torilo-project/src/components/admin/AdminOrdersTab.jsx
  - Torilo-project/src/context/ProductContext.jsx
  - Torilo-project/src/context/NotificationContext.jsx
  - Torilo-project/src/pages/HomePage.jsx
  - Torilo-project/src/pages/CatalogPage.jsx
  - Torilo-project/src/pages/ProductDetailPage.jsx
  - Torilo-project/src/pages/CartPage.jsx
  - Torilo-project/src/pages/CheckoutPage.jsx
  - Torilo-project/src/pages/PaymentCallbackPage.jsx
  - Torilo-project/src/pages/OrdersPage.jsx
  - Torilo-project/src/pages/OrderDetailPage.jsx
  - Torilo-project/src/pages/ProfilePage.jsx
  - Torilo-project/src/utils/currency.js
  - Torilo-project/src/index.css
---

# SonicGadgets Storefront UX Audit

## Table of Contents
- [Executive scorecard](#executive-scorecard)
- [Audit scope and baseline](#audit-scope-and-baseline)
- [Usability and task clarity](#usability-and-task-clarity)
- [Visual hierarchy and craft](#visual-hierarchy-and-craft)
- [State and edge coverage](#state-and-edge-coverage)
- [Accessibility and keyboard](#accessibility-and-keyboard)
- [Responsive and consistency](#responsive-and-consistency)
- [Remediation backlog](#remediation-backlog)

## Executive scorecard
**Overall Verdict:** **Adequate (solid core e-commerce mechanics; friction in discovery, image framing, and error/edge handling)**

| Dimension | Rating | Key Evidence |
| :--- | :--- | :--- |
| Usability & Task Clarity | **Adequate** | Clean checkout/order flow, but no header search, repetitive homepage rows, and unconfirmed `Clear Cart` (`Navbar.jsx`, `HomePage.jsx`, `CartPage.jsx`) |
| Visual Hierarchy & Craft | **Adequate** | Strong slate/cyan brand identity, but `bg-slate-900` + `object-cover` clashes with white-studio shots and category icons ignore real photos (`ProductCard.jsx`, `HomePage.jsx`) |
| State & Edge Coverage | **Friction** | `HomePage` drops catalog fetch errors with no retry, `App.jsx` lacks a `404` route, and `ProductContext` fails all 3 calls together (`ProductContext.jsx`, `HomePage.jsx`, `App.jsx`) |
| Accessibility & Keyboard | **Adequate** | Clear `aria-label`/`role="alert"` on main forms & toasts, but missing skip link, `:focus-visible` consistency, and `htmlFor` wiring in `AdminProductsTab.jsx` |
| Responsive & Consistency | **Adequate** | Clean responsive grids and Naira formatting, though mobile category chips wrap densely and `AdminStatsGrid` uses `$` icon for `₦` (`CatalogPage.jsx`, `AdminStatsGrid.jsx`) |
| Remediation Readiness | **Strong** | Bounded, file-referenced slices ready for immediate implementation |

**Top 3 High-Impact Blockers:**
1. **Silent catalog failures & missing 404 route** (`ProductContext.jsx`, `HomePage.jsx`, `App.jsx`).
2. **Header search absence & mismatched `bg-slate-900` product image framing** (`Navbar.jsx`, `ProductCard.jsx`, `HomePage.jsx`).
3. **Unconfirmed destructive actions** (`Clear Cart` in `CartPage.jsx`, `CANCELLED` status in `AdminOrdersTab.jsx`).

**First Remediation Slice to Build Next:** **Slice 1 — Resilient States & 404 Fallback** (`ProductContext.jsx`, `HomePage.jsx`, `App.jsx`).

## Audit scope and baseline
- **Product & Stack:** **SonicGadgets** full-stack electronics & gadgets storefront (`React 19 + Vite + Tailwind CSS` frontend in `Torilo-project/`, `Django REST Framework` backend in `Djangobackend/`).
- **Governing Design Baseline:** No standalone `DESIGN.md` or `EXPERIENCE.md` exists yet; the active visual baseline is dark slate (`#0F172A`) + cyan (`#06B6D4` / `#22D3EE`) on a `slate-50` canvas configured via `Torilo-project/src/config/store.js`, `BrandLogo.jsx`, and `index.css`.
- **Surfaces Inspected:**
  - **Customer Storefront:** `Navbar.jsx`, `HomePage.jsx` (`/`), `CatalogPage.jsx` (`/products`), `ProductDetailPage.jsx` (`/products/:slug`), `ProductCard.jsx`, `CartPage.jsx` (`/cart`), `CheckoutPage.jsx` (`/checkout`), `PaymentCallbackPage.jsx`, `OrdersPage.jsx` (`/orders`), `OrderDetailPage.jsx` (`/orders/:id`), `ProfilePage.jsx` (`/profile`), `LoginPage.jsx` (`/login`), `RegisterPage.jsx` (`/register`), and `App.jsx` shell/footer.
  - **Admin Dashboard:** Included in scope (`AdminDashboardPage.jsx` `/admin`, `AdminStatsGrid.jsx`, `AdminProductsTab.jsx`, `AdminOrdersTab.jsx`).
- **Primary User Tasks Evaluated:**
  1. Discover and compare gadgets from homepage or search/filter catalog (`24` seeded items across `4` categories).
  2. Inspect specs/stock and add items to cart (guest `localStorage` → authenticated merge).
  3. Complete checkout in Naira (`₦`) via Flutterwave and track order status.
  4. Manage inventory, Cloudinary uploads, and order statuses in `/admin`.
- **Accessibility Target:** Practical usability, clear interactive affordances, and visible keyboard focus states (formal WCAG AA ceremony excluded per scope).

## Usability and task clarity
**Rating:** **Adequate**

### What Works Well
- **Clear checkout & order flow:** `CartPage.jsx:229-242` explains why guest shoppers must sign in before paying and preserves the `/checkout` redirect via router `state`. `CheckoutPage.jsx:43-55` dynamically quotes delivery fees by Nigerian state (`Lagos ₦3,500`, `Abuja/FCT`, etc.), and `ProductDetailPage.jsx:226-230` gives an immediate `"View Cart →"` link right after adding an item.
- **Helpful catalog controls:** `CatalogPage.jsx:104-173` pairs search, category chips with live item counts, and 4 clear sort options (`Newest First`, `Price: Low to High`, `Price: High to Low`, `Name: A to Z`).
- **Low-friction admin workflow:** `AdminDashboardPage.jsx:12-17` organizes inventory, categories, orders, and customers into 4 focused tabs with inline KPI cards.

### Friction Points Found
1. **No search bar in the global header (`Navbar.jsx:40-75`):** Shoppers landing on `/` or `/orders` cannot search for a product directly from the navbar — they must click `Catalog` (`/products`) first.
2. **Homepage Featured & Latest overlap (`HomePage.jsx:210-214, 277-281`, `ProductContext.jsx:12-22`):** `Featured Electronics` renders every featured product (`9` items), and `Latest Arrivals` slices the newest `6` products overall — duplicating several cards on the same page and making the homepage feel repetitive.
3. **Destructive "Clear Cart" without confirmation (`CartPage.jsx:81-90`):** Clicking `Clear Cart` immediately empties the cart with no confirmation or undo (whereas `AdminProductsTab.jsx:139` confirms deletes).
4. **Missing result count & related items (`CatalogPage.jsx:129-174`, `ProductDetailPage.jsx:242-258`):** `CatalogPage` doesn't tell shoppers how many results matched (`"Showing X gadgets"`), and `ProductDetailPage` ends at the specs table with no related gadgets in the same category.
5. **Instant status change on Admin Orders (`AdminOrdersTab.jsx:114-126`):** Changing an order dropdown (including to `CANCELLED`) fires a `PATCH` immediately with no confirmation step for cancellation.

## Visual hierarchy and craft
**Rating:** **Adequate**

### What Works Well
- **Brand & color discipline:** `BrandLogo.jsx`, `HomePage.jsx:29-127`, and `Navbar.jsx` establish a cohesive dark slate (`#0F172A`) + electric cyan (`#06B6D4`) palette on a crisp `slate-50` surface (`index.css:11`), and `currency.js:10-16` cleanly drops `.00` decimals on whole Naira prices.
- **Scannable product cards & detail pages:** `ProductCard.jsx:61-102` surfaces category, brand, price, and stock status at a glance; `ProductDetailPage.jsx:242-257` presents technical specs in a clean 2-column grid.

### Visual & Craft Defects Found
1. **Image container mismatch & edge clipping (`ProductCard.jsx:40-48`, `ProductDetailPage.jsx:127-134`):** Image frames use `bg-slate-900` + `object-cover` inside `aspect-[4/3]`. White-background studio shots (`Samsung Galaxy S24 Ultra`, `Xiaomi 14 Ultra`, `Samsung Galaxy Tab S9`, `Anker Prime`, `Anker 737`, `UGREEN Nexode`) appear as stark white blocks or clip slightly at the top/bottom on `1:1` shots (`Anker Prime` `750×750`), clashing visually beside full-bleed lifestyle photos.
2. **Unused category photography (`HomePage.jsx:165-167`):** `Shop by Category` cards show small `44×44` outline icons (`FiSmartphone`, `FaLaptop`, `FiHeadphones`, `FiWatch`) even though every `Category` now has a verified Cloudinary `image_url`.
3. **Dense 3-line card text stack (`ProductCard.jsx:70-78`):** Every card includes a 2-line truncated description under the title (`line-clamp-2`), making 24-card catalog grids feel text-heavy instead of letting product photo, title, and Naira price breathe.
4. **Competing gradient banner (`HomePage.jsx:218-247`):** The mid-page `Nationwide Express Dispatch` banner uses a heavy `from-cyan-600 to-slate-900` gradient that visually competes with the hero section rather than acting as a supporting break.
5. **Minor icon & KPI number polish (`AdminStatsGrid.jsx:33,45,61`):** `Successful Sales` displays a dollar icon (`FiDollarSign`) on a Naira (`₦`) metric, and `lg:grid-cols-5` uses `text-2xl` without `tabular-nums`, risking tight wrapping on multi-million Naira totals.

## State and edge coverage
**Rating:** **Friction**

| Surface | Cold Load | Empty State | Validation / Network Error | Partial / Stale State |
| :--- | :--- | :--- | :--- | :--- |
| `HomePage.jsx` + `ProductContext.jsx` | Skeleton cards (`HomePage.jsx:200-208`) | Renders empty grid with no fallback | **Broken:** `error` & `refreshCatalog` ignored; `Promise.all` fails all 3 calls together | Needs `Promise.allSettled` + retry UI |
| `App.jsx` Routes | `ErrorBoundary` catches render crashes | **Missing:** No `<Route path="*" />` 404 page | — | Unknown URLs render blank `<main>` |
| `CatalogPage.jsx` | 6 skeleton cards | Clear empty card + `Clear Filters` button | Alert banner (`CatalogPage.jsx:175-182`) | No pagination as catalog grows |
| `ProductDetailPage.jsx` | Centered `LoadingSpinner` | `Product Not Found` card + back link | Inline notice + toast | `quantity` & `cartNotice` don't reset if `slug` changes in place |
| `CartPage.jsx` & `CheckoutPage.jsx` | Centered `LoadingSpinner` | Empty cart card + `Browse Catalog` CTA | Inline error + toast | `Clear Cart` has no confirm guard |
| `PaymentCallbackPage.jsx` & `OrderDetailPage.jsx` | Centered `LoadingSpinner` | Missing `tx_ref` routes to `/payment/failed` | Redirects with error reason; retry payment on `/orders/:id` | Solid |
| `AdminDashboardPage.jsx` | Centered `LoadingSpinner` | Empty states per tab | Error banner + per-tab alerts | Instant `CANCELLED` status save without confirm |

## Accessibility and keyboard
**Rating:** **Adequate**

### Practical Strengths
- Forms in `RegisterPage.jsx`, `LoginPage.jsx`, `ProfilePage.jsx`, and `CheckoutPage.jsx` pair `<label htmlFor>` with `<input id>` and `autoComplete`.
- Status and error regions consistently use `role="alert"`, `role="status"`, and `aria-live="polite"` (`NotificationContext.jsx:57`).
- Icon-only controls (`CartPage.jsx:170,182,199`, `AdminProductsTab.jsx:206,468,477`, `Navbar.jsx:125`) include `aria-label`.

### Practical Gaps
1. **No keyboard skip link & inconsistent focus rings (`App.jsx:33`, `index.css`):** Keyboard users tab through the entire header on every route, and links/buttons without custom `focus:ring` rely on inconsistent browser defaults.
2. **Unlinked form labels in Admin (`AdminProductsTab.jsx:214-312`):** Product create/edit `<label>` elements lack `htmlFor` / `id` associations.
3. **Toggle & filter state cues (`CatalogPage.jsx:131-155`):** Category filter buttons reflect active state only visually without `aria-pressed`.

## Responsive and consistency
**Rating:** **Adequate**

- **Grid & Viewport Behavior:** `HomePage`, `CatalogPage`, `CartPage`, `CheckoutPage`, and `AdminDashboardPage` adapt cleanly across `sm`, `md`, and `lg` breakpoints using consistent `max-w-7xl` / `max-w-6xl` containers and overflow-x tables in admin.
- **Responsive Gaps:**
  1. On narrow phones (`< 640px`), `CatalogPage.jsx:130-156` wraps 5 category pill buttons vertically, pushing products down; a horizontal scrollable strip (`flex-nowrap overflow-x-auto sm:flex-wrap`) keeps filters compact.
  2. `AdminStatsGrid.jsx:45` uses `lg:grid-cols-5`, which squeezes long Naira totals (`Successful Sales`) at `1024px–1200px` without `tabular-nums` or responsive sizing.
  3. Placeholder/unused starter file `PlaceholderPage.jsx` sits unused in `src/pages/` while `App.jsx` lacks a 404 page.

## Remediation backlog
Ordered by user impact, ready for immediate implementation:

### Slice 1 — Resilient States & 404 Fallback (`Critical`)
- **Target files:** `Torilo-project/src/context/ProductContext.jsx`, `Torilo-project/src/pages/HomePage.jsx`, `Torilo-project/src/App.jsx`
- **Fix:** Switch `ProductContext` to `Promise.allSettled` per endpoint, display a visible error + `"Retry"` banner on `HomePage` if catalog loading fails, and add a `<Route path="*" />` 404 page in `App.jsx`.
- **Verification:** `npm run lint` and `npm run build` pass; invalid URL shows 404 view with catalog/home links.

### Slice 2 — Header Search, Category Photos & Homepage De-duplication (`High`)
- **Target files:** `Torilo-project/src/components/Navbar.jsx`, `Torilo-project/src/pages/HomePage.jsx`, `Torilo-project/src/pages/ProductDetailPage.jsx`
- **Fix:** Add quick search to desktop & mobile `Navbar` routing to `/products?q=...`; render real `category.image_url` thumbnails on `HomePage` category cards; cap `Featured Electronics` to 6 items and prioritize non-featured newest items in `Latest Arrivals` so rows don't duplicate; soften the mid-page dispatch banner; reset `quantity`/`cartNotice` on `slug` change and add a `"Similar in this Category"` grid on `ProductDetailPage`.
- **Verification:** Homepage shows distinct Featured & Latest sections with category imagery; navbar search filters `/products`.

### Slice 3 — Product Image Framing, Catalog Pagination & Safe Cart Clear (`High`)
- **Target files:** `Torilo-project/src/components/ProductCard.jsx`, `Torilo-project/src/pages/ProductDetailPage.jsx`, `Torilo-project/src/pages/CatalogPage.jsx`, `Torilo-project/src/pages/CartPage.jsx`
- **Fix:** Update `ProductCard` and `ProductDetailPage` image wrappers to a neutral light studio surface (`bg-white` / `bg-slate-100/70` with `object-contain p-3`) and remove the dense 2-line description on `ProductCard`; add `"Showing X of Y gadgets"` count, horizontal mobile category scroll with `aria-pressed`, and 12-item pagination (`Show More`) on `CatalogPage`; add confirmation before `Clear Cart` in `CartPage`.
- **Verification:** All 24 products render without white-box clashes or clipped studio edges; mobile chips scroll cleanly.

### Slice 4 — Practical Focus States & Admin Polish (`Medium`)
- **Target files:** `Torilo-project/src/index.css`, `Torilo-project/src/App.jsx`, `Torilo-project/src/components/admin/AdminStatsGrid.jsx`, `Torilo-project/src/components/admin/AdminProductsTab.jsx`, `Torilo-project/src/components/admin/AdminOrdersTab.jsx`
- **Fix:** Add `"Skip to main content"` link and clean `:focus-visible` ring defaults; replace `FiDollarSign` with a `₦` badge + `tabular-nums` in `AdminStatsGrid`; wire `htmlFor`/`id` on `AdminProductsTab` inputs; confirm before changing an order to `CANCELLED` in `AdminOrdersTab`.
- **Verification:** `npm run lint`, `npm run build`, and `manage.py test api` all pass cleanly.
