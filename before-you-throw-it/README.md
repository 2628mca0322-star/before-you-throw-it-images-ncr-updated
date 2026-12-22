# Before You Throw It

Frontend demonstration of a waste-reduction product: identify an everyday item, understand its condition, then choose reuse, repair, donation, resale, upcycling, or recycling before disposal.

Built with HTML5, CSS3, vanilla JavaScript (ES6+), Bootstrap 5, Bootstrap Icons, and Chart.js. No backend is required.

## Run locally

1. Open the `before-you-throw-it` folder in VS Code.
2. Start Live Server (or any static server) with `index.html` as the root.
3. Browse from the home page. Relative paths work from `index.html` and from files in `pages/`.

Do not open nested pages as `file://` without a server if the browser blocks module-like behaviour; a local server is the intended workflow.

## Main flow

1. Home explains the idea.
2. **Check an Item** searches the demo catalogue (20+ items), sets condition and preference.
3. **Recommendations** ranks next steps and can save an idea or log an action.
4. **DIY** filters upcycling projects.
5. **Sorting Guide** answers “where does this go?”
6. **Find a Place** shows demo drop-off points (no live maps API).
7. **My Impact** charts localStorage actions, estimates, and badges.
8. **Saved** and **Learn** keep lists and short articles.

## Data and future backend

Demo catalogues live in `js/items.js`. Persistence lives in `js/storage.js` (`localStorage` only).

Comments in the JavaScript mark where a later **Java Spring Boot + REST + MySQL** layer can replace demo data, for example:

- `GET /api/items`
- `POST /api/recommendations` (including a future AI model)
- `GET /api/places?city=`
- `GET/POST /api/actions`

Keep the current object shapes (`id`, `name`, `category`, `material`, `impactGrams`, and so on) so the UI does not need a redesign.

Impact numbers are **demo estimates**, not scientific measurements.

## Theme

Light/dark mode is stored as `byti_theme`. Colours are CSS variables in `css/style.css` and `css/dark-mode.css`.

## Project structure

See the folders `pages/`, `css/`, `js/`, and `images/` next to this file.


## User login and registration (prototype)

- `pages/register.html` creates a local demo account.
- `pages/login.html` signs in an existing account.
- `js/auth.js` handles registration, login, logout, and access checks.
- `css/auth.css` styles the authentication pages.
- Visitors can browse public pages without logging in. Saving DIY ideas/recommendations and opening Saved/My Impact require login.
- Saved ideas, recommendations, and action history are stored separately for each logged-in account in this browser.

**Security limitation:** This remains a frontend-only college prototype. Account records and password hashes are stored in browser LocalStorage; client-side authentication can be bypassed and PBKDF2 in the browser is still not a substitute for server-side password storage. Do not use real or reused passwords. A real deployment needs backend authentication, salted password hashing (such as Argon2id or bcrypt), server-side authorization, and HTTPS.


## DIY photos and Delhi / NCR places

- DIY card photographs are configured in `js/diy.js` inside the `DIY_IMAGE_URLS` object. Replace any URL with an image URL of your choice. If a remote image is unavailable, the card shows a small fallback message instead of the old geometric illustration.
- Delhi / NCR place records are in `js/items.js` inside `DEMO_PLACES`. Each listing includes its address, category, accepted material notes, source website and optional contact / hours.
- `pages/find-place.html` contains the search form and a note explaining that visitors should confirm drop-off details before travelling.
- `js/main.js` renders the place cards, detail modal and Google Maps directions links.
- The Bengaluru, Mumbai and Pune entries remain marked as demonstration records. Delhi / NCR records are based on publicly listed collection points; this page is not a live location or availability service.

- The DIY photo URLs point to third-party image hosts. Check each host’s usage terms and replace the URLs with images you have permission to use before public deployment.
