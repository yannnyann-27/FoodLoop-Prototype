# FoodLoop (frontend prototype)

HTML, CSS, JavaScript and Tailwind CSS (CDN). Open `index.html` in a browser.
Demo sign-in: choose any approved account on `auth/login.html`
(Sunrise Bakery = donor, Hope Community Kitchen = recipient, FoodLoop Admin = admin).

```
foodloop/
├─ index.html              landing page
├─ config/store.js         data layer (localStorage now; becomes PHP + PostgreSQL via PDO later)
├─ includes/               icons.js + layout.js  (header/footer/sidebar partials, shared helpers)
├─ assets/css/app.css      design system v2 (sky-blue tokens, shell, dashboard, components, motion)
├─ assets/js/app.js        toasts, confirm dialog, count-up, entrances, drawer
├─ auth/                   login + registration (admin approval required)
├─ donor/                  dashboard, listings and requests, give money, history
├─ recipient/              browse goods, requests
├─ admin/                  dashboard and reports, accounts, listings, contributions, fund usage
└─ transparency/           public verified totals, expenses, remaining funds
```
Data resets by clearing localStorage. Payments are never processed here; only records are verified.

## Design notes (v2)
- Font: Manrope. Palette: sky blue (`--blue-*`), with amber, orange and teal accents for stat cards and status pills.
- Shared pieces live in `includes/layout.js` (shell, search, notifications, stat cards, sparklines, bar chart, tables, pills).
- Dashboard figures are computed from the stored data (`config/store.js`: `series`, `tot`, `pctDelta`). "Meals" use an estimated meals-per-unit (`mp`) on each listing.
- Demo data key is now `foodloop.v2`; old `foodloop.v1` data is ignored.
- Ctrl/Cmd + K focuses search. The bell lists items that need attention for the signed-in role.
