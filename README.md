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
- `js/lib/fetch/`: data retrieval functions, including power prices from the REST API
- `js/lib/helper/`: chart data helpers
- `js/router.js`: Vue Router routes
- `css/styles.css`: original component styles, scoped by page/component selectors

The authentication API is served from `https://localhost:7235/api/auth`; power prices are loaded from `https://localhost:7235/api/PowerPrice/{area}/{date}`. API prices are converted from DKK/MWh to the dashboard's kr./kWh units. Start the existing backend and ensure its CORS and HTTPS configuration permits the static frontend origin. Signed-in users use their profile price area; visitors default to `dk1`. The profile fixture, registration placeholder and unconnected logout button are unchanged. The login token is not printed to the console.

Vue Datepicker v11 is used because it provides a browser-global build; Vue Router 4 and ApexCharts 5 use browser-global CDN builds. No CI or tests are configured in this example.
