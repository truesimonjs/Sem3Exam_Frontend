# Strøm Alert - CDN example

This version uses plain HTML, CSS and JavaScript with Vue 3's Options API. It follows the structure of PairProgrammingSem3_frontend, based on the other-example branch of Sem3Exam_Frontend.

## Run locally

Open the repository folder in VS Code and use Live Server on `index.html`, or serve the folder using a static HTTP server (for example `python -m http.server 8000`). No npm install or build step is needed. Internet access is required for the CDN libraries.

Routes use hash navigation: `#/`, `#/profil`, `#/login` and `#/register`.

## Structure

- `index.html`: CDN imports, component scripts and app mount
- `js/main.js`: Vue app creation
- `js/components/`: globally registered reusable components
- `js/views/`: globally registered page components
- `js/lib/fetch/`: data retrieval functions, including API-backed start results
- `js/lib/helper/`: chart data and mock-price helpers
- `js/router.js`: Vue Router routes
- `css/styles.css`: original component styles, scoped by page/component selectors

The login API remains `https://localhost:7235/api/auth/login`; start the existing backend and ensure its CORS and HTTPS configuration permits the static frontend origin. The existing mock prices, profile fixture, registration placeholder and unconnected logout button are unchanged. The login token is not printed to the console.

Vue Datepicker v11 is used because it provides a browser-global build; Vue Router 4 and ApexCharts 5 use browser-global CDN builds. No CI or tests are configured in this example.
