# TripMate – Smart Travel Planner

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue)

**TripMate – Smart Travel Planner** is a full-stack travel planning, deterministic itinerary generation, domestic budget estimation, and currency-safe expense management web application built on a 3-tier client-server architecture.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Problem Statement & Objectives](#2-problem-statement--objectives)
3. [Implemented Features](#3-implemented-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Project Folder Structure](#6-project-folder-structure)
7. [Real External API Integrations](#7-real-external-api-integrations)
8. [Automatic Itinerary Generation Methodology](#8-automatic-itinerary-generation-methodology)
9. [Budget Estimation & Expense Tracking](#9-budget-estimation--expense-tracking)
10. [Database & Authentication Overview](#10-database--authentication-overview)
11. [Installation & Environment Setup](#11-installation--environment-setup)
12. [Running the Application](#12-running-the-application)
13. [Testing & Validation Summary](#13-testing--validation-summary)
14. [Known Limitations](#14-known-limitations)
15. [Future Enhancements](#15-future-enhancements)
16. [Academic Project & Team Details](#16-academic-project--team-details)

---

## 1. Introduction

Organizing a trip typically forces travelers to switch between disconnected tools—search engines for attractions, separate weather sites for forecasts, notes or spreadsheets for day-by-day plans, and finance apps for tracking on-trip spending. Commercial booking aggregators prioritize reservations and commissions over daily itinerary organization, while generative AI planners frequently hallucinate nonexistent attractions, coordinates, or prices.

TripMate unifies the end-to-end travel workflow into a single responsive web platform grounded strictly in **real open geographic and meteorological data** (Nominatim, OpenStreetMap Overpass API, and Open-Meteo), **deterministic rule-based scheduling**, **transparent heuristic domestic budgeting**, and **strictly isolated per-user financial tracking**.

---

## 2. Problem Statement & Objectives

### Problem Statement
Travelers lack an integrated, transparent planning system that connects verified destination coordinates, genuine local points of interest, multi-day weather forecasts, balanced daily scheduling, and budget-versus-actual expense analytics without relying on fabricated data or fragmented spreadsheets.

### Project Objectives
- **Secure Identity & Data Isolation:** Provide JWT-based authentication and bcrypt password hashing so every user's trips, itineraries, and expenses remain strictly isolated.
- **Complete Trip Lifecycle Management:** Support creating, viewing, editing, and cascade-deleting trips with automatic inclusive calendar duration calculation.
- **Authentic Geographic & POI Discovery:** Resolve destination coordinates via Nominatim and fetch genuine nearby attractions via OpenStreetMap Overpass with proper attribution and zero fabricated ratings or ticket prices.
- **Live Meteorological Context:** Retrieve multi-day weather forecasts and normalized WMO conditions from Open-Meteo.
- **Deterministic Smart Itinerary Generation:** Build balanced, weather-aware, non-duplicate daily schedules with bounded execution and resilient fallbacks.
- **Transparent Budgeting & Currency-Safe Expense Analytics:** Offer documented Indian domestic per-diem planning estimates alongside full expense CRUD and segregated multi-currency tracking.

---

## 3. Implemented Features

| Module | Implemented Capabilities |
| :--- | :--- |
| **Authentication & Profile** | Registration, login, JWT session restoration (`GET /api/auth/me`), logout, clickable navbar profile badge, editable user profile (`name`, `email`, `phone`, `preferredCurrency` via `PUT /api/auth/profile`), and profile photo upload (`POST /api/auth/profile/photo` with Multer, 5 MB image limit). |
| **Trip Management** | Full Trip CRUD (`POST/GET/PUT/DELETE /api/trips`), Nominatim destination autocomplete, server-side inclusive UTC duration calculation, status tracking (`planned`, `ongoing`, `completed`), and automatic cascade deletion of linked itineraries and expenses. |
| **Destination & Places** | Real destination geocoding (`/api/destinations/search`) and nearby genuine POI discovery (`/api/destinations/places`) across `tourism`, `historic`, `amenity=place_of_worship`, `leisure`, and `natural` OSM tags, with TTL caching and stale-cache fallback indicators. |
| **Weather Forecast** | Live daily forecasts (`/api/weather`) with max/min temperature, precipitation sum, precipitation probability, max wind speed, and normalized WMO weather descriptions. |
| **Automatic Itinerary** | One-click deterministic itinerary generation, regeneration, and deletion (`/api/trips/:tripId/itinerary*`) with balanced day-wise distribution, weather awareness, geographic proximity clustering, category diversity, duplicate prevention, and loading/retry UI guards. |
| **Budget Estimator** | Transparent Indian domestic per-diem planning range (`budget`, `moderate`, `luxury`) with 4-category breakdown (`/api/trips/:tripId/budget-estimate`) and explicit unsupported notice for international destinations. |
| **Expense Management & Analytics** | Full Expense CRUD across 6 categories (`transport`, `accommodation`, `food`, `activities`, `shopping`, `other`), dynamic `totalSpent`, `remaining` budget, category subtotals (`/api/trips/:tripId/expenses/summary`), and cross-currency segregation. |
| **Frontend SPA** | 7 React pages (`Login`, `Register`, `Dashboard`, `CreateTrip`, `TripDetails`, `EditTrip`, `Profile`), `ProtectedRoute` guards, React `ErrorBoundary`, responsive Tailwind CSS layout, and clear loading/empty/error states. |

---

## 4. Technology Stack

| Layer | Technology | Version (from `package.json`) | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | React & React DOM | `^18.3.1` | Component-based SPA rendering & hooks |
| **Build Tool** | Vite | `^6.1.0` | Dev server (port `5173`), `/uploads` proxy, production bundling |
| **Styling** | Tailwind CSS, PostCSS, Autoprefixer | `^3.4.17` | Utility-first responsive UI & custom `primary` palette |
| **Routing** | React Router DOM | `^7.18.4` | Client-side routing & protected route guards |
| **HTTP Client** | Axios | `^1.7.9` | REST client with Bearer token interceptor & 35s timeout |
| **Icons** | Lucide React | `^0.475.0` | Travel, weather, navigation, and finance icons |
| **Backend Runtime** | Node.js | v18+ | Event-driven server runtime with native `fetch` |
| **Web Framework** | Express.js | `^4.21.2` | RESTful API routing, middleware, and static file serving |
| **Database & ODM** | MongoDB Atlas & Mongoose | `^9.10.2` | Cloud NoSQL persistence, schema validation, virtuals, indexes |
| **Authentication** | `jsonwebtoken` & `bcryptjs` | `^9.0.3` / `^3.0.3` | 7-day signed JWTs & 10-round salted password hashing |
| **File Uploads** | `multer` | `^2.4.0` | Multipart profile image upload & MIME/size validation |
| **Security & Config** | `helmet`, `cors`, `dotenv` | `^8.3.0` / `^2.8.5` / `^16.4.7` | HTTP security headers, origin whitelisting, env config |
| **Dev Tooling** | `nodemon` | `^3.1.9` | Optional backend hot-reload during development |

---

## 5. System Architecture

TripMate follows a modular **3-Tier Client-Server Architecture**:

```mermaid
graph TD
    subgraph Client_Tier["Presentation Tier: Browser (React 18 + Vite + Tailwind CSS)"]
        UI["7 Pages & 15 Reusable Components"]
        Router["React Router DOM 7 + ProtectedRoute + ErrorBoundary"]
        AuthCtx["AuthContext (localStorage token)"]
        Axios["Axios Client (Bearer Interceptor, 35s Timeout)"]
        UI --> Router --> AuthCtx --> Axios
    end

    subgraph Server_Tier["Application Tier: Node.js + Express 4 (Port 5000)"]
        Middleware["Helmet (CORP cross-origin) + CORS + JSON Parsers + Static /uploads/profiles"]
        AuthMW["JWT Auth Middleware & Multer Upload Middleware"]
        Controllers["Controllers (auth, trip, destination, weather, itinerary, budget, expense)"]
        Services["Services (trip, destination, weather, itinerary, budget, expense)"]
        Cache["In-Memory TTL Caches & Nominatim 1 req/s Throttle"]
        ErrorMW["Centralized Error Handler"]

        Middleware --> AuthMW --> Controllers --> Services
        Services --> Cache
        Controllers -.-> ErrorMW
    end

    subgraph External_APIs["External Open APIs"]
        Nominatim["Nominatim API (Geocoding)"]
        Overpass["Public Overpass APIs (OSM POIs)"]
        OpenMeteo["Open-Meteo API (Weather Forecasts)"]
    end

    subgraph Data_Tier["Data Tier"]
        Mongoose["Mongoose 9 ODM"]
        Atlas[("MongoDB Atlas\n(users, trips, itineraries, expenses)")]
        Disk[("Local Disk\nbackend/uploads/profiles/")]
        Mongoose --> Atlas
    end

    Axios -->|"HTTP REST / JSON"| Middleware
    UI -->|"GET /uploads/profiles/*"| Middleware
    Services -->|"HTTPS GET"| Nominatim
    Services -->|"HTTPS POST (bbox nwr)"| Overpass
    Services -->|"HTTPS GET"| OpenMeteo
    Services --> Mongoose
    AuthMW -->|"Profile Photo Storage"| Disk
```

---

## 6. Project Folder Structure

```text
tripmate/
├── START_TRIPMATE.bat                 # Windows one-click launcher (backend + frontend + browser)
├── package.json                       # Workspace helper scripts
├── README.md                          # Project documentation
├── .gitignore                         # Root ignore rules
├── backend/
│   ├── .env.example                   # Backend environment variable template
│   ├── .gitignore                     # Backend ignore rules (.env, node_modules, logs)
│   ├── package.json                   # Backend dependencies and scripts
│   ├── uploads/profiles/              # Runtime storage for uploaded user profile photos
│   └── src/
│       ├── server.js                  # Entry point, MongoDB connection, graceful shutdown
│       ├── app.js                     # Express middleware, static uploads, routes, error handler
│       ├── config/db.js               # MongoDB Atlas connection via MONGO_URI
│       ├── models/                    # Mongoose schemas: User, Trip, Itinerary, Expense
│       ├── middleware/                # auth.js (JWT), upload.js (Multer), errorHandler.js
│       ├── routes/                    # auth, trip, destination, weather, itinerary, budget, expense
│       ├── controllers/               # HTTP validation & response controllers
│       ├── services/                  # Business logic, external API clients, itinerary & budget engines
│       └── utils/                     # jwt.js, cache.js, weatherCodes.js
├── frontend/
│   ├── .env.example                   # Frontend environment variable template
│   ├── .gitignore                     # Frontend ignore rules
│   ├── index.html                     # SPA entry HTML
│   ├── package.json                   # Frontend dependencies and Vite scripts
│   ├── vite.config.js                 # Vite server config (port 5173 + /uploads proxy)
│   ├── tailwind.config.js             # Tailwind CSS theme configuration
│   ├── postcss.config.js              # PostCSS configuration
│   └── src/
│       ├── main.jsx                   # React root mount
│       ├── App.jsx                    # Router, AuthProvider, Navbar, ErrorBoundary, 7 routes
│       ├── index.css                  # Tailwind directives & base typography
│       ├── context/AuthContext.jsx    # Auth state, session restoration, profile updates
│       ├── services/                  # Axios client & domain API modules
│       ├── pages/                     # Login, Register, Dashboard, CreateTrip, TripDetails, EditTrip, Profile
│       └── components/                # Navbar, ProtectedRoute, ErrorBoundary, Trip/Place/Weather/Itinerary/Budget/Expense UI
└── docs/
    ├── TripMate_Final_Project_Report.md
    ├── PHASE10_DOCUMENTATION_VERIFICATION_REPORT.md
    └── diagrams/                      # 12 Mermaid architecture, UML, DFD, and ER specifications
```

---

## 7. Real External API Integrations

TripMate enforces a **real-data-only policy** with open attribution and zero fabricated attractions, ratings, reviews, or weather figures:

| Provider | Purpose | Integration Details | Caching & Resilience |
| :--- | :--- | :--- | :--- |
| **Nominatim (OpenStreetMap)** | Destination search & geocoding | `GET https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5` with configurable `NOMINATIM_USER_AGENT`. | Enforces `>= 1000 ms` request throttling (`throttleNominatim()`), 10s timeout, in-flight deduplication, and **30-minute** in-memory cache (`destinationCache`). |
| **Overpass API (OpenStreetMap)** | Genuine local POI discovery | `POST` bounding-box query (`[bbox:south,west,north,east]`) using `nwr[...]["name"]` and `out center 80;` across `tourism`, `historic`, `amenity=place_of_worship`, `leisure`, and `natural`, filtered by Haversine distance `<= radius`. | Queries public Overpass endpoints (`overpass-api.de`, `overpass.openstreetmap.fr`, `maps.mail.ru`) with per-endpoint cooldowns (`5 min`), HTTP `429` `Retry-After` respect, `24s` overall deadline, **15-minute** `placesCache`, and **6-hour** `stalePlacesCache` fallback (failed calls are never cached as empty). |
| **Open-Meteo** | Daily meteorological forecasts | `GET https://api.open-meteo.com/v1/forecast` requesting `weather_code`, `temperature_2m_max`, `temperature_2m_min`, `precipitation_sum`, `precipitation_probability_max`, and `wind_speed_10m_max` (`timezone=auto`). | Maps 28 WMO weather codes via `WMO_CODE_MAP`, enforces 10s default timeout (`2–12s` clamped), in-flight deduplication, and **20-minute** `weatherCache`. |

---

## 8. Automatic Itinerary Generation Methodology

The itinerary engine in [backend/src/services/itineraryService.js](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/backend/src/services/itineraryService.js) is **deterministic and rule-based** (no LLM or machine-learning model is used):

1. **Ownership & Concurrency Protection:** Verifies `Trip` ownership (`{ _id: tripId, userId }`) and deduplicates simultaneous generation requests for the same `{userId}:{tripId}` within a bounded `26s` overall deadline.
2. **Parallel Coordinate, POI & Weather Retrieval:** Resolves destination coordinates via Nominatim, then fetches initial POIs (`5000 m` radius) and Open-Meteo forecasts in parallel (`Promise.allSettled`). Weather unavailability (`weatherContext: null`) never blocks itinerary creation.
3. **Bounded Radius Expansion:** If initial POIs are below `min(totalDays * 3, 12)` and deadline budget remains (`> 6s`), expands sequentially to `15000 m` and `25000 m` without discarding already-fetched genuine POIs on expansion timeouts.
4. **Filtering, Deduplication & Relevance Ranking:** Filters invalid coordinates/unnamed entries, deduplicates by `osmId` and normalized place name, and scores places deterministically (`scorePlace`) using attraction category priority, metadata richness (`website`, `address`), and proximity (`osmId` tie-breaker).
5. **Balanced Multi-Day Allocation:** Distributes `min(rankedPlaces.length, totalDays * 3)` across all inclusive trip days (`basePerDay + (day < remainder ? 1 : 0)`) so later days (e.g., Day 3 and Day 4) are not starved when POIs are limited.
6. **Weather-Aware, Diverse & Clustered Slot Selection:** Assigns up to 3 places/day into heuristic slots—Morning (`09:00–11:00`), Afternoon (`12:00–14:00`), and Evening (`16:00–18:00`)—preferring indoor/cultural POIs on adverse weather days (rain/drizzle/storm codes or `precipitationSum > 1.0 mm`), outdoor POIs on clear mornings/afternoons, intra-day category variety, and nearest-hop geographic proximity.
7. **Safe Upsert:** Saves via `Itinerary.findOneAndUpdate(..., { upsert: true })` only after generation succeeds, preserving any previously saved itinerary if regeneration fails.

---

## 9. Budget Estimation & Expense Tracking

### Domestic Budget Estimation (`budgetService.js`)
- Evaluates `duration * travelers` (`totalTravelerDays`) for destinations matching the built-in Indian location list (`INDIAN_LOCATIONS`).
- Returns transparent heuristic ranges in `INR` labeled `classification: 'estimated'` (not live quotes):

| Travel Tier | Accommodation | Food | Transport | Activities | Total / Person / Day |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Budget** (`minimum`) | ₹800 | ₹500 | ₹300 | ₹300 | **₹1,900** |
| **Moderate** (`estimatedBudget` & breakdown) | ₹1,500 | ₹1,000 | ₹700 | ₹600 | **₹3,800** |
| **Luxury** (`maximum`) | ₹3,500 | ₹2,200 | ₹1,500 | ₹1,200 | **₹8,400** |

- International destinations safely return `supported: false` without fabricated foreign pricing.

### Expense Tracking & Currency-Safe Analytics (`expenseService.js`)
- Supports creating, listing, editing, and deleting trip expenses across 6 categories (`transport`, `accommodation`, `food`, `activities`, `shopping`, `other`) and 4 currencies (`INR`, `USD`, `EUR`, `GBP`) with positive finite amount validation (`>= 0.01`).
- `/api/trips/:tripId/expenses/summary` computes `totalSpent`, 6 category totals, and `remaining = trip.budget - totalSpent` (`null` if no budget is set) strictly for expenses matching `trip.currency`.
- Cross-currency expenses are segregated into `unconvertedExpenses` with `hasCrossCurrencyExpenses: true` rather than inventing exchange rates.

---

## 10. Database & Authentication Overview

### MongoDB Atlas Collections (Mongoose 9)
1. **`User` (`users`):** `name` (2–50 chars), `email` (unique, lowercase), `password` (bcrypt 10 rounds, `select: false`), `currency` (`INR`/`USD`/`EUR`/`GBP`, aliased via `preferredCurrency` virtual), `phone` (optional, max 25 chars), `profilePhoto` (nullable local path), `bio` (optional, max 250 chars), timestamps.
2. **`Trip` (`trips`):** `userId` (indexed ref), `destination`, `startDate`, `endDate`, `travelers` (int `>= 1`), `currency`, `budget` (`>= 0`), `status` (`planned`/`ongoing`/`completed`), `notes` (max 500 chars), virtual `duration` (inclusive calendar days), timestamps.
3. **`Itinerary` (`itineraries`):** `tripId` (ref), `userId` (ref), `days` array (`dayNumber`, `YYYY-MM-DD` `date`, nullable `weatherContext`, `items` with OSM coordinates/slots/attribution), unique compound index `{ tripId: 1, userId: 1 }`.
4. **`Expense` (`expenses`):** `tripId` (ref), `userId` (ref), `category`, `amount`, `currency`, `description` (max 250 chars), `expenseDate`, compound index `{ tripId: 1, userId: 1, expenseDate: -1 }`.

### Security & Authorization
- Stateless HS256 JWTs (`7d` expiration) validated by `authenticate` middleware across all `/api/trips*`, `/api/auth/me`, and `/api/auth/profile*` endpoints.
- Strict user isolation: every query scopes by `req.user.userId`; cross-user or malformed IDs return `HTTP 404` without disclosing record existence.
- Deleting a trip cascades to delete all associated `Itinerary` and `Expense` documents.
- `helmet` (`crossOriginResourcePolicy: 'cross-origin'`), `cors`, and centralized Mongoose/Multer error sanitization (`errorHandler.js`).

---

## 11. Installation & Environment Setup

### Prerequisites
- **Node.js** (v18+ recommended; v20.19+ / v24.x compatible with Mongoose 9)
- **npm** (v9+)
- **MongoDB Atlas** cluster connection string

### Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Variable Configuration
Create `backend/.env` (and optionally `frontend/.env`) based on the provided `.env.example` templates. **Never commit `.env` files or real credentials.**

**`backend/.env` (from `backend/.env.example`):**
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
JWT_SECRET=<your-strong-random-jwt-secret>
NOMINATIM_USER_AGENT=TripMate/1.0 (contact: <your-contact-email>)
```

**`frontend/.env` (optional, from `frontend/.env.example`):**
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 12. Running the Application

### Verified `package.json` Scripts

| Scope | Command | Purpose | Default Port / URL |
| :--- | :--- | :--- | :--- |
| **Backend** (`backend/`) | `npm start` | Run Express server (`node src/server.js`) | `http://localhost:5000` (Health: `/api/health`) |
| **Backend** (`backend/`) | `npm run dev` | Run Express server with `nodemon` | `http://localhost:5000` |
| **Frontend** (`frontend/`) | `npm run dev` | Start Vite development server | `http://localhost:5173/` |
| **Frontend** (`frontend/`) | `npm run build` | Create production bundle in `frontend/dist/` | — |
| **Frontend** (`frontend/`) | `npm run preview` | Preview production bundle locally | — |
| **Root** (workspace) | `npm run backend:start` / `backend:dev` | Proxy backend start/dev from root | `http://localhost:5000` |
| **Root** (workspace) | `npm run frontend:dev` / `frontend:build` | Proxy frontend dev/build from root | `http://localhost:5173/` |

### Windows One-Click Startup (`START_TRIPMATE.bat`)
For Windows demonstrations, a root launcher [START_TRIPMATE.bat](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/START_TRIPMATE.bat) is included:
1. Ensure ports `5000` and `5173` are free.
2. Double-click `START_TRIPMATE.bat` (or run `START_TRIPMATE.bat` from the project root).
3. It launches **Backend (`npm start`)** and **Frontend (`npm run dev`)** in separate visible Command Prompt windows using relative paths (`%~dp0`), waits 5 seconds, and opens `http://localhost:5173/` in your default browser.
4. To stop the servers, press `Ctrl+C` inside each server Command Prompt window (confirm `Y` if prompted) and close the windows.

---

## 13. Testing & Validation Summary

- **Phase 2–9 Historical Verification ([docs/TripMate_Final_Project_Report.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/TripMate_Final_Project_Report.md), [docs/PHASE10_DOCUMENTATION_VERIFICATION_REPORT.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/PHASE10_DOCUMENTATION_VERIFICATION_REPORT.md)):**
  - **31/31** Phase 9 integration matrix tests passed against MongoDB Atlas and live external APIs (`AUTH-01..04`, `TRIP-01..04`, `DEST-01..02`, `WEATHER-01..02`, `ITIN-01..03`, `BUDGET-01..02`, `EXP-01..04`, `CURR-01`, `SEC-01..03`, `UI-01..04`, `REG-01..02`), alongside regression suites across Phases 2–8.
- **Targeted Post-Fix Verification (Overpass POI & Itinerary Fixes):**
  - Verified live genuine POI retrieval for **Rishikesh** (77 POIs) and **Jaipur** (72 POIs), 4-day Rishikesh itinerary generation (`1,417 ms`, 12 unique POIs balanced 3/day with Open-Meteo forecasts), cached responses (`8 ms` via `localhost:5000`), sandboxed timeout/failure/stale-cache/concurrency/weather-resilience edge cases, and `npm --prefix frontend run build` (`vite build` succeeded with 0 errors).

---

## 14. Known Limitations

- **External API Availability & Rate Limits:** POI discovery, geocoding, and forecasts rely on public Nominatim, Overpass, and Open-Meteo infrastructure; upstream outages or rate limits affect live lookups when no cached data is present.
- **Weather Forecast Horizon:** Open-Meteo provides forecasts only within its active forecast window (~16 days); far-future or past trip dates fall back to weather-unadjusted itineraries (`weatherContext: null`).
- **Heuristic Budget & Schedule Times:** Domestic budget estimates apply static Indian per-diem assumptions rather than live hotel/transport quotes; international destinations return an explicit unsupported notice. Itinerary time slots (`09:00–11:00`, `12:00–14:00`, `16:00–18:00`) are planning heuristics, not verified venue opening hours.
- **Currency Segregation Without FX Conversion:** Multi-currency expenses are isolated rather than converted, while the Dashboard summary displays a raw total across trips.
- **Local Profile Photo Storage & Account Scope:** Uploaded profile photos are stored on local server disk (`backend/uploads/profiles/`). `User.bio` is supported in the backend model/controller but not exposed in the `Profile.jsx` form. Password recovery, real email verification, account deletion, and inbound API rate-limiting middleware are not implemented.

---

## 15. Future Enhancements

- **Account Lifecycle Features:** Forgot Password, Reset Password, real email verification, and self-service Account Deletion.
- **Live Currency Conversion & International Budgets:** Real-time FX API integration and calibrated per-diem models for international destinations.
- **Interactive Maps & Routing:** Leaflet/Mapbox integration showing daily POI clusters and realistic travel-time routing.
- **Export & Collaboration:** PDF / `.ics` calendar exports and shared multi-traveler trip workspaces.
- **Production Infrastructure:** Cloud object storage (S3/Cloudinary) for profile photos, inbound Express rate limiting, and `bio` UI editing.

---

## 16. Academic Project & Team Details

- **Project Title:** TripMate – Smart Travel Planner
- **Developed by:** Ritu Vashishth
- **Team Member:** Swarn
- **University:** Galgotias University
- **Supporting Documentation:** [docs/TripMate_Final_Project_Report.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/TripMate_Final_Project_Report.md) | [docs/PHASE10_DOCUMENTATION_VERIFICATION_REPORT.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/PHASE10_DOCUMENTATION_VERIFICATION_REPORT.md) | [docs/diagrams/](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams)

