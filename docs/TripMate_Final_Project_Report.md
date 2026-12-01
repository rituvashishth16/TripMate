# TRIPMATE – SMART TRAVEL PLANNER

## A Full-Stack Web Application for Travel Planning, Itinerary Generation, Budget Estimation and Expense Management

---

### ACADEMIC PROJECT REPORT

Submitted in partial fulfillment of the requirements for the award of the degree of  
**[Insert Course / Program Name, e.g., Bachelor of Technology in Computer Science and Engineering]**

**Submitted by:**  
- **Student Name:** [Insert Student Name]  
- **Admission / Roll Number:** [Insert Admission Number]  
- **Section / Batch:** [Insert Section / Batch]  

**Under the Guidance of:**  
- **Project Guide / Supervisor:** [Insert Faculty Guide Name]  
- **Designation:** [Insert Faculty Designation]  

**Department of Computer Science and Engineering**  
**[Insert University / Institution Name]**  
**Academic Year:** [Insert Academic Year, e.g., 2025–2026]

---

## 2. Certificate / Declaration Placeholder

### CERTIFICATE OF ORIGINALITY

This is to certify that the project entitled **"TRIPMATE – SMART TRAVEL PLANNER"** submitted by **[Insert Student Name]** (Admission No: **[Insert Admission Number]**) in partial fulfillment of the requirements for the award of the degree of **[Insert Degree Name]** in the Department of Computer Science and Engineering at **[Insert University / Institution Name]**, is an authentic record of the student's own work carried out under my supervision and guidance.

The matter embodied in this report has not been submitted by the candidate to any other University or Institution for the award of any degree or diploma.

\
\
______________________________  
**[Insert Faculty Guide Name]**  
Project Supervisor / Guide  
Department of Computer Science and Engineering  
[Insert University / Institution Name]  

\
______________________________  
**Head of the Department (HOD)**  
Department of Computer Science and Engineering  
[Insert University / Institution Name]  

---

### CANDIDATE DECLARATION

I hereby declare that the project report entitled **"TRIPMATE – SMART TRAVEL PLANNER"**, submitted to **[Insert University / Institution Name]**, is a bona fide record of my original practical and academic work. All external sources of geographic and meteorological data (Nominatim, OpenStreetMap Overpass API, Open-Meteo), software libraries, frameworks, and reference literature have been duly acknowledged. No part of this project has been plagiarized, fabricated, or previously submitted for any other degree.

\
\
______________________________  
**[Insert Student Name]**  
Roll / Admission No: [Insert Admission Number]  
Date: 2026-09-25  

---

## 3. Acknowledgement

I express my deepest gratitude to my project guide, **[Insert Faculty Guide Name]**, for invaluable guidance, constructive critique, and continuous technical encouragement throughout the architecture, implementation, and verification of TripMate.

I also extend my sincere thanks to the Department of Computer Science and Engineering at **[Insert University / Institution Name]** for providing the infrastructural resources, computational facilities, and supportive academic environment necessary to bring this engineering project to completion.

Furthermore, I acknowledge the OpenStreetMap community, Nominatim maintainers, and the Open-Meteo project for providing open, reliable web services and APIs that made authentic geographic search, points-of-interest mapping, and meteorological forecasting possible without resorting to fabricated or synthetic data.

Lastly, I thank my family and peers for their continuous motivation and moral support during the development lifecycle.

---

## 4. Abstract

**TripMate** is an end-to-end, full-stack travel planning and expense management web application designed to solve the problem of fragmented travel preparation. Modern travelers are routinely forced to navigate disjointed platforms—consulting disparate search engines for destination ideas, third-party weather websites for forecasts, spreadsheet software for itineraries, and separate finance applications for expense tracking. This fragmentation leads to disorganization, budget overruns, and planning fatigue.

TripMate bridges this gap by unifying trip management into a cohesive, responsive web platform built on a 3-tier architecture: a React 19 single-page application (SPA) styled with Tailwind CSS, a Node.js/Express RESTful backend, and a cloud-hosted MongoDB Atlas database cluster. The system features:
1. **User Authentication & Data Isolation:** Secure registration, login, and profile retrieval governed by JWT (JSON Web Tokens) and bcrypt password hashing (10 salt rounds), ensuring absolute user privacy and data isolation.
2. **Destination & POI Intelligence:** Real geographic geocoding powered by Nominatim and live point-of-interest (POI) discovery via the OpenStreetMap (OSM) Overpass API, ensuring zero fabricated attractions, ratings, or ticket prices.
3. **Meteorological Integration:** Live, location-specific meteorological forecasts fetched from the Open-Meteo API, providing daily maximum/minimum temperatures, precipitation probabilities, and normalized WMO weather conditions.
4. **Deterministic Itinerary Generation:** A weather-aware backend algorithm that organizes up to 3 non-duplicate, genuine attractions per day across inclusive trip dates with structured morning, afternoon, and evening planning slots.
5. **Transparent Budget Estimation:** A calibrated domestic heuristic model that projects budget, moderate, and comfort spending tiers based on traveler count and duration, explicitly labeled as planning estimates rather than live quotes.
6. **Expense Tracking & Currency Safety:** Full CRUD operations for user-entered expenditures categorized across transport, accommodation, food, activities, shopping, and other. Multi-currency expenditures are segregated without applying invented or hardcoded exchange rates.
7. **Dynamic Analytics:** Real-time calculation of total spent, remaining budget, and category distributions.

The complete software lifecycle was verified across Phases 2 through 9 via 31 comprehensive integration matrix tests, achieving a 100% pass rate with zero dynamic mock data and zero credential leakage.

---

## 5. Table of Contents

- 1. Cover Page
- 2. Certificate / Declaration Placeholder
- 3. Acknowledgement
- 4. Abstract
- 5. Table of Contents
- 6. List of Figures
- 7. List of Tables
- 8. Introduction
- 9. Problem Definition
- 10. Existing System & Limitations
- 11. Proposed System
- 12. Objectives
- 13. Scope of the Project
- 14. Feasibility Study
- 15. Requirement Elicitation
- 16. Functional Requirements
- 17. Non-Functional Requirements
- 18. Hardware Requirements
- 19. Software Requirements
- 20. Technology Stack
- 21. System Architecture
- 22. Database Design & Schemas
- 23. API Architecture & Endpoint Specification
- 24. Module Description
  - 24.1 Authentication Module
  - 24.2 Trip Management Module
  - 24.3 Destination & Places Module
  - 24.4 Weather Module
  - 24.5 Itinerary Module
  - 24.6 Budget Estimation Module
  - 24.7 Expense Management Module
  - 24.8 Analytics Module
  - 24.9 Frontend UI Module
- 25. UML Diagrams
- 26. Data Flow Diagrams (DFD)
- 27. Database / Entity-Relationship (ER) Representation
- 28. Security Design & Hardening
- 29. Real Data, Estimated Data, and User Data Taxonomy
- 30. UI Screenshot Documentation
- 31. Testing Strategy
- 32. Comprehensive Test Cases Table
- 33. Integration Testing & Verification Summary
- 34. Phase 2–9 Regression Summary
- 35. Results & Discussion
- 36. Limitations
- 37. Future Scope
- 38. Conclusion
- 39. References

---

## 6. List of Figures

- **Figure 1:** System Architecture (3-Tier Architecture Diagram)
- **Figure 2:** Use Case Diagram
- **Figure 3:** Activity Diagram (Complete Traveler Workflow)
- **Figure 4:** Sequence Diagram — User Authentication & Session Rehydration
- **Figure 5:** Sequence Diagram — Trip Planning & Itinerary Generation
- **Figure 6:** Sequence Diagram — Expense Management & Dynamic Summary
- **Figure 7:** Class Diagram (Backend Models & Service Interfaces)
- **Figure 8:** Trip State Lifecycle Diagram
- **Figure 9:** DFD Level 0 (Context Diagram)
- **Figure 10:** DFD Level 1 (System Decomposition Diagram)
- **Figure 11:** DFD Level 2 (Subsystem Decomposition for Trip & Expense Engines)
- **Figure 12:** Database & Entity-Relationship (ER) Diagram

---

## 7. List of Tables

- **Table 1:** Hardware Environment Specifications
- **Table 2:** Software Environment Specifications
- **Table 3:** Core Technology Stack Summary
- **Table 4:** Complete API Endpoint Specification
- **Table 5:** Data Classification Taxonomy (Real vs. Estimated vs. User-Entered)
- **Table 6:** Phase 9 Integration Test Matrix (31 Verified Test Cases)
- **Table 7:** Phase 2 Through Phase 8 Regression Suite Summary

---

## 8. Introduction

Travel has become an integral aspect of modern life, offering recreational, educational, and professional benefits. However, organizing an effective, enjoyable trip requires extensive preparation, including researching destinations, identifying tourist spots, monitoring local weather forecasts, scheduling day-by-day activities, establishing budget expectations, and diligently tracking on-the-road expenditures.

Traditionally, travelers manage these facets in isolation: using web search engines for destination discovery, bookmarking travel blogs, consulting meteorological websites, creating manual schedules in text editors or paper notebooks, and tabulating receipts in personal finance spreadsheets. This dispersed workflow leads to cognitive overload, schedule conflicts caused by unexpected weather conditions, and frequent financial surprises when expenditures exceed planned limits.

**TripMate** addresses this problem directly by providing a consolidated, full-stack web application. By integrating open external geographic and meteorological APIs with a deterministic scheduling engine, a transparent budget estimator, and an isolated expense tracking system, TripMate offers travelers a single dashboard to plan, schedule, and financially monitor their journeys.

---

## 9. Problem Definition

Planning and executing a travel itinerary involves multiple interdependent variables:
1. **Information Fragmentation:** Destination details, attraction hours, weather conditions, and travel times exist across separate web services, forcing travelers to synthesize information manually.
2. **Scheduling Complexity:** Creating a realistic day-by-day itinerary requires factoring in geographic proximity, daily pacing, and weather feasibility (e.g., avoiding outdoor hikes during torrential rain). Manual planning often leads to over-scheduling or fatigue.
3. **Lack of Transparent Budgeting:** Prospective travelers often lack clear benchmarks for domestic travel costs, leading either to inaccurate assumptions or over-reliance on speculative commercial quotes.
4. **Disorganized On-Trip Expense Tracking:** During transit, travelers incur numerous incidental expenses across transportation, food, lodging, and activities. Without a dedicated tool tied directly to their trip parameters, receipts are lost, cross-currency purchases are miscalculated, and budget overruns are discovered only after the trip concludes.
5. **Data Privacy and Isolation Risks:** Users require guaranteed isolation of their private travel dates, budgets, and personal financial receipts from unauthorized parties.

TripMate solves these challenges by providing an integrated web system that automates scheduling heuristics, links expenses directly to trips, ensures mathematical accuracy, and maintains strict user data isolation.

---

## 10. Existing System & Limitations

Existing approaches to travel planning can be broadly grouped into two categories:

### 10.1 Manual / Disconnected Tools
- **Paper Planners & Digital Notes:** High friction; no automated duration calculation, no real-time weather alerts, and zero automated calculations.
- **Spreadsheets (Excel, Google Sheets):** While capable of expense tracking, spreadsheets lack direct integration with geographic maps, live weather forecasts, or automated destination discovery. They require manual data entry for every point of interest.

### 10.2 Commercial Travel Platforms & Limitations
- **Commercial Aggregators:** Commercial platforms focus predominantly on booking flights and hotels to maximize commission revenue rather than helping the user organize daily activities and manage personalized on-the-road expenses.
- **Speculative Budget Estimators:** Many online calculators present static, unverified commercial quotes or obscure their estimation formulas behind opaque algorithms.
- **Over-Complicated AI Solutions:** Generative AI travel planners frequently hallucinate non-existent attractions, close-down establishments, fabricated ticket prices, and inaccurate geographic coordinates.

---

## 11. Proposed System

TripMate introduces an integrated, deterministic, 3-tier travel management solution designed around data authenticity and user control:

```
[Presentation Layer: React 19 + Vite + Tailwind CSS]
                    │ (REST / JSON via Axios)
                    ▼
[Application Layer: Node.js + Express + JWT Security]
                    │
         ┌──────────┼──────────┐
         ▼          ▼          ▼
   [Nominatim]  [Overpass]  [Open-Meteo] (External Services)
                    │
                    ▼
[Data Layer: MongoDB Atlas Cloud Database Cluster]
```

### Key Advantages of the Proposed System:
- **Zero Fabricated Dynamic Data:** All destination coordinates come from Nominatim, all points of interest come from OpenStreetMap, and all forecasts come from Open-Meteo.
- **Deterministic Scheduling:** Day-by-day itineraries are generated algorithmically with strict limits (maximum 3 places per day), eliminating duplicate attractions and incorporating live forecast indicators.
- **Transparent Budget Estimations:** Domestic travel budgets are derived from documented per-diem planning assumptions and presented with explicit tier breakdowns (minimum, baseline, maximum).
- **Strict Currency Safety:** Multi-currency receipts are preserved in their native currencies; the system strictly avoids applying fictitious exchange rates.
- **Cascade Purging & Data Hygiene:** Deleting a trip cleanly purges all linked itineraries and expense records, maintaining zero database orphans.

---

## 12. Objectives

The primary engineering objectives of the TripMate system are:
1. **User Authentication & Data Isolation:** Develop secure registration, login, and session persistence using bcrypt password hashing and JWT tokens, enforcing user ownership across all resources.
2. **Trip Lifecycle Management:** Implement full CRUD operations for user trips, with automatic server-side inclusive calendar duration calculations.
3. **Geographic & POI Integration:** Connect to Nominatim for destination geocoding and the OpenStreetMap Overpass API for real attractions, preserving open attribution.
4. **Meteorological Forecasting:** Integrate Open-Meteo to supply multi-day temperature ranges, precipitation probabilities, and normalized WMO weather conditions.
5. **Deterministic Itinerary Generation:** Build a reliable scheduling algorithm that sequences real POIs into morning, afternoon, and evening slots while observing weather conditions and duration constraints.
6. **Transparent Budget Modeling:** Implement a documented domestic heuristic estimator with min/base/max tiers and clear non-commercial labeling.
7. **Expense Management & Financial Analytics:** Provide full expense tracking across standardized categories, mathematical summary aggregation, and cross-currency safety.
8. **Responsive UI:** Deliver an intuitive, responsive user interface using React 19, Tailwind CSS, and React Router DOM.

---

## 13. Scope of the Project

### 13.1 In-Scope Functionality
- Authenticated user account creation, login, and session persistence.
- Trip creation, duration calculation, editing, retrieval, and cascade deletion.
- Real-time destination geocoding via Nominatim.
- Tourist attraction retrieval from OpenStreetMap via Overpass API.
- Live multi-day weather forecasts via Open-Meteo API.
- Deterministic, weather-aware daily itinerary generation and manual deletion.
- Domestic budget estimation heuristic for Indian destinations.
- Expense creation, listing, updating, deletion, and category-wise aggregation.
- Mathematical budget-vs-actual analytics and cross-currency segregation.
- Client-side routing with protected route guards and user-facing error boundaries.

### 13.2 Out-of-Scope (Explicitly Excluded)
To preserve project focus, technical stability, and factual integrity, the following features are outside the scope of this implementation:
- Direct flight, train, or bus ticketing systems.
- Commercial hotel reservation or booking engines.
- Payment gateway integrations (e.g., Stripe, Razorpay).
- Automated live foreign exchange rate conversion.
- Generative AI / Large Language Model (LLM) text generation.
- Social networking, travel buddy matchmaking, or public trip sharing.
- Multi-tier administrative backends or moderation panels.

---

## 14. Feasibility Study

### 14.1 Technical Feasibility
The technical stack—React 19, Vite, Tailwind CSS, Node.js, Express, and MongoDB Atlas—is widely established, well-documented, and fully compatible across platforms. OpenStreetMap Overpass, Nominatim, and Open-Meteo provide free-tier RESTful access without mandatory billing setups. The project's deterministic algorithms run with low latency on standard hardware. Thus, the system is technically feasible.

### 14.2 Economic Feasibility
TripMate leverages open-source libraries and open community APIs (OpenStreetMap, Open-Meteo) and operates within the free tier of MongoDB Atlas. Development and testing require standard consumer computing equipment. No commercial API licensing fees, proprietary database subscriptions, or third-party paid components were incurred. The project demonstrates high economic feasibility.

### 14.3 Operational Feasibility
The system requires only a standard web browser (Chrome, Firefox, Edge, Safari) on the client side. The user interface features clear navigation, form validations, loading indicators, and accessible error messages. The application requires no specialized technical training for travelers to use.

### 14.4 Schedule Feasibility
The project was structured and executed systematically through 10 distinct phases (Phase 0 Setup through Phase 9 Testing & Hardening, concluding in Phase 10 Final Deliverables). Each phase had explicit validation criteria and test harnesses, ensuring steady, verifiable progress without timeline overruns.

---

## 15. Requirement Elicitation

Requirements were elicited by analyzing the travel planning workflow: pre-trip destination discovery, itinerary drafting, budget planning, in-trip expense logging, and post-trip financial reconciliation.

---

## 16. Functional Requirements

- **FR-01: User Registration:** The system shall allow new users to register with a name, valid email address, password (minimum 6 characters), preferred currency, and optional bio.
- **FR-02: Authentication & JWT Issuance:** The system shall authenticate users against bcrypt-hashed passwords and issue a signed JSON Web Token valid for 7 days.
- **FR-03: User Profile Retrieval:** The system shall return the authenticated user's profile via `GET /api/auth/me` when supplied with a valid Bearer token.
- **FR-04: Trip Creation:** The system shall allow authenticated users to create trips with a destination string, start date, end date, travelers count (minimum 1), base currency, optional budget, and notes.
- **FR-05: Server-Side Duration Calculation:** The system shall calculate the inclusive duration in calendar days using UTC timestamps (`endDate - startDate + 1`).
- **FR-06: Trip Retrieval & Filtering:** The system shall retrieve trips belonging strictly to the authenticated user.
- **FR-07: Trip Update:** The system shall allow users to update their trip dates, traveler count, currency, budget, status (`planned`, `ongoing`, `completed`), and notes.
- **FR-08: Trip Deletion & Cascade Purge:** The system shall delete a trip and automatically cascade-purge all linked itineraries and expense records from MongoDB Atlas.
- **FR-09: Destination Geocoding Search:** The system shall query Nominatim to resolve destination text queries into verified geographic coordinates, display names, and OSM attributions.
- **FR-10: Nearby POI Discovery:** The system shall query the OpenStreetMap Overpass API for genuine tourism, historic, and natural amenities within a specified radius.
- **FR-11: Real Weather Retrieval:** The system shall retrieve live multi-day forecasts from Open-Meteo based on latitude, longitude, and trip calendar dates.
- **FR-12: Deterministic Itinerary Generation:** The system shall generate a structured day-by-day itinerary with up to 3 non-duplicate POIs per day, assigned planning time slots, and weather context annotations.
- **FR-13: Itinerary Retrieval & Deletion:** The system shall allow users to view their generated itinerary and explicitly delete or regenerate it.
- **FR-14: Transparent Budget Estimation:** The system shall calculate domestic travel budget estimates across minimum, baseline, and maximum tiers based on traveler count and duration, explicitly labeled as an estimate.
- **FR-15: Expense Creation:** The system shall record user expenditures with an amount (> 0), category, currency, description, and expense date.
- **FR-16: Expense Validation:** The system shall enforce allowed categories (`transport`, `accommodation`, `food`, `activities`, `shopping`, `other`) and reject non-positive amounts.
- **FR-17: Expense Modification & Deletion:** The system shall allow users to update or delete individual expense entries belonging to their trips.
- **FR-18: Dynamic Expense Analytics:** The system shall calculate total spent, remaining budget, and category totals dynamically.
- **FR-19: Currency Safety:** The system shall segregate expenses whose currency differs from the trip base currency, avoiding fictitious exchange rates.
- **FR-20: User Data Isolation:** The system shall prevent cross-user access, returning HTTP 404 for unowned resources without leaking their existence.

---

## 17. Non-Functional Requirements

- **NFR-01: Security:** Passwords must be hashed using bcrypt with 10 salt rounds. All protected APIs must validate signed JWT tokens. No private credentials, database connection strings, or JWT secrets may be exposed in source code or client bundles.
- **NFR-02: Data Integrity:** All foreign key relationships (`userId`, `tripId`) must reference valid MongoDB ObjectIds. Deleting parent trips must leave zero orphaned child records.
- **NFR-03: Performance:** External geocoding and weather queries should leverage in-memory TTL caching to avoid redundant upstream requests and respect third-party rate limits.
- **NFR-04: Reliability & Fault Tolerance:** Upstream API failures (e.g., Overpass rate limits) must be caught gracefully and return informative fallback responses without crashing the server.
- **NFR-05: Usability & Responsiveness:** The user interface must adapt across mobile, tablet, and desktop screens with consistent Tailwind CSS utility styling, clear loading spinners, and readable error alerts.
- **NFR-06: Maintainability:** Code must adhere to modular separation of concerns across Models, Controllers, Services, Middleware, Routes, and React Components.

---

## 18. Hardware Requirements

| Component | Minimum Specification | Recommended Specification |
| :--- | :--- | :--- |
| **Processor** | Dual-core 2.0 GHz x64 | Quad-core 2.5 GHz or higher |
| **System Memory (RAM)** | 4 GB | 8 GB or 16 GB |
| **Storage Space** | 2 GB free disk space | 5 GB SSD free storage |
| **Network Interface** | Standard broadband connection | High-speed broadband (for API calls) |
| **Display Resolution** | 1024 x 768 pixels | 1920 x 1080 pixels (Full HD) |

---

## 19. Software Requirements

| Component | Technology / Tool | Version Utilized |
| :--- | :--- | :--- |
| **Operating System** | Microsoft Windows | Windows 10 / 11 (PowerShell) |
| **Runtime Environment** | Node.js | v24.19.0 LTS |
| **Package Manager** | npm | v11.17.0 |
| **Database System** | MongoDB Atlas Cloud Cluster | v8.0.x / Mongoose 8.x |
| **Development Environment** | Antigravity IDE / VS Code | Modern Release |
| **Web Browser** | Google Chrome / Mozilla Firefox | Modern Chromium / Gecko |
| **Version Control** | Git | 2.x |

---

## 20. Technology Stack

| Layer | Technology | Purpose in TripMate |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 | Declarative UI rendering, component reusability, and reactive state management |
| **Build Tool** | Vite 6 | Ultra-fast Hot Module Replacement (HMR) and optimized ES-module production bundling |
| **Styling** | Tailwind CSS 3 | Utility-first responsive design, modern typography, and color tokens |
| **Client Routing** | React Router DOM 7 | Declarative client-side routing, route parameters, and protected navigation guards |
| **HTTP Client** | Axios | Promise-based asynchronous HTTP requests with unified error handling |
| **UI Iconography** | Lucide React | Clean, modern vector icons for travel, weather, navigation, and finance |
| **Backend Runtime** | Node.js | Non-blocking, event-driven JavaScript server environment |
| **Web Framework** | Express 4 | RESTful API routing, middleware orchestration, and HTTP request parsing |
| **Database ODM** | Mongoose 8 | Object Data Modeling, schema validation, indexes, and relationship management |
| **Database** | MongoDB Atlas | Scalable, highly available cloud NoSQL document storage |
| **Authentication** | JWT (`jsonwebtoken`) | Stateless token-based user authorization with 7-day expiration |
| **Cryptography** | `bcryptjs` | Irreversible cryptographic password hashing with 10 salt rounds |
| **HTTP Security** | Helmet & CORS | HTTP header security and Cross-Origin Resource Sharing control |
| **External Geocoding** | Nominatim API | Real-time global geocoding, coordinates resolution, and place autocomplete |
| **External Places** | OpenStreetMap Overpass | Querying authentic open-source points of interest and heritage sites |
| **External Weather** | Open-Meteo API | Location-based weather forecasts, temperatures, and WMO codes |

---

## 21. System Architecture

TripMate implements a classic **3-Tier Client-Server Architecture**:

```mermaid
graph TD
    subgraph Client_Tier [Presentation Layer: Client Web Browser]
        UI[React 19 SPA + Vite + Tailwind CSS]
        Router[React Router DOM]
        AuthCtx[AuthContext & localStorage]
        ApiClient[Axios Client with Bearer Interceptor]
        UI --> Router
        Router --> AuthCtx
        AuthCtx --> ApiClient
    end

    subgraph Server_Tier [Application Layer: Node.js & Express API Server]
        API[Express App /api]
        Security[Helmet & CORS Middleware]
        AuthMW[JWT Authentication Middleware]
        
        API --> Security
        Security --> AuthMW
        
        subgraph ControllersLayer [Controllers Layer]
            AC[authController]
            TC[tripController]
            DC[destinationController]
            WC[weatherController]
            IC[itineraryController]
            BC[budgetController]
            EC[expenseController]
        end
        
        subgraph ServicesLayer [Service & Business Logic Layer]
            AS[authService / jwt.js]
            TS[tripService]
            DS[destinationService]
            WS[weatherService]
            IS[itineraryService]
            BS[budgetService]
            ES[expenseService]
            Cache[(In-Memory Cache TTL)]
        end
        
        AuthMW --> ControllersLayer
        AC --> AS
        TC --> TS
        DC --> DS
        WC --> WS
        IC --> IS
        BC --> BS
        EC --> ES
        
        DS --> Cache
        WS --> Cache
    end

    subgraph External_APIs [External Data Providers - Real APIs]
        Nom[Nominatim API\nGeocoding & Autocomplete]
        Overpass[OpenStreetMap Overpass API\nPoints of Interest POIs]
        Meteo[Open-Meteo API\nMeteorological Forecasts]
    end

    subgraph Database_Tier [Data Layer: MongoDB Atlas Cloud Cluster]
        Mongoose[Mongoose ODM]
        DB[(MongoDB Atlas)]
        
        subgraph Collections [Collections]
            UColl[(Users)]
            TColl[(Trips)]
            IColl[(Itineraries)]
            EColl[(Expenses)]
        end
        
        Mongoose --> DB
        DB --> UColl
        DB --> TColl
        DB --> IColl
        DB --> EColl
    end

    ApiClient -->|HTTP REST / JSON| API
    DS -->|HTTPS GET| Nom
    DS -->|HTTPS POST/GET| Overpass
    WS -->|HTTPS GET| Meteo
    ServicesLayer --> Mongoose
```

1. **Presentation Layer:** The user interacts with a React SPA running in the browser. Client state is managed via React Context and Hooks. Requests are dispatched via Axios with Bearer authorization headers.
2. **Application Layer:** Express handles request validation, executes authentication middleware, routes requests to dedicated controllers, and coordinates business logic through services. Transient API calls to Nominatim, Overpass, and Open-Meteo are cached in-memory with strict TTLs.
3. **Data Layer:** MongoDB Atlas stores persistent documents across four structured collections (`users`, `trips`, `itineraries`, `expenses`) modeled through Mongoose schemas with compound indexes.

---

## 22. Database Design & Schemas

### 22.1 User Model (`backend/src/models/User.js`)
- `_id`: ObjectId (Primary Key)
- `name`: String, required, trimmed, 2–50 characters.
- `email`: String, required, unique, lowercase, trimmed, validated via RFC-compliant regex.
- `password`: String, required, minimum 6 characters, `select: false` (hashed via bcrypt pre-save hook).
- `currency`: String, enum: `['INR', 'USD', 'EUR', 'GBP']`, default `'INR'`.
- `bio`: String, trimmed, maximum 250 characters, default `''`.
- `createdAt` / `updatedAt`: Timestamps.

### 22.2 Trip Model (`backend/src/models/Trip.js`)
- `_id`: ObjectId (Primary Key)
- `userId`: ObjectId, ref: `'User'`, required, indexed.
- `destination`: String, required, trimmed.
- `startDate`: Date, required.
- `endDate`: Date, required.
- `travelers`: Number, required, integer >= 1.
- `currency`: String, enum: `['INR', 'USD', 'EUR', 'GBP']`, default `'INR'`.
- `budget`: Number, minimum 0, default 0.
- `status`: String, enum: `['planned', 'ongoing', 'completed']`, default `'planned'`.
- `notes`: String, trimmed, maximum 500 characters, default `''`.
- `duration`: Virtual field computed as `Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1`.
- `createdAt` / `updatedAt`: Timestamps.

### 22.3 Itinerary Model (`backend/src/models/Itinerary.js`)
- `_id`: ObjectId (Primary Key)
- `tripId`: ObjectId, ref: `'Trip'`, required, indexed.
- `userId`: ObjectId, ref: `'User'`, required, indexed.
- `days`: Array of embedded `itineraryDaySchema`:
  - `dayNumber`: Number, required, >= 1.
  - `date`: String, required, regex `/^\d{4}-\d{2}-\d{2}$/`.
  - `weatherContext`: Embedded subdocument `{ date, weatherCode, description, temperatureMax, temperatureMin, precipitationSum, precipitationProbabilityMax, windSpeedMax }`.
  - `items`: Array of embedded `itineraryItemSchema`:
    - `placeId`: String.
    - `osmId`: Number.
    - `placeName`: String.
    - `category`: String.
    - `latitude` / `longitude`: Number.
    - `suggestedStartTime`: String (e.g., `'09:00'`).
    - `suggestedEndTime`: String (e.g., `'11:00'`).
    - `weatherContext`: String.
    - `source`: String, default `'OpenStreetMap Overpass'`.
- Compound Index: `{ tripId: 1, userId: 1 }` (unique constraint).

### 22.4 Expense Model (`backend/src/models/Expense.js`)
- `_id`: ObjectId (Primary Key)
- `tripId`: ObjectId, ref: `'Trip'`, required, indexed.
- `userId`: ObjectId, ref: `'User'`, required, indexed.
- `category`: String, required, enum: `['transport', 'accommodation', 'food', 'activities', 'shopping', 'other']`.
- `amount`: Number, required, finite positive float (min 0.01).
- `currency`: String, enum: `['INR', 'USD', 'EUR', 'GBP']`, default `'INR'`.
- `description`: String, required, trimmed, maximum 250 characters.
- `expenseDate`: Date, required.
- Compound Index: `{ tripId: 1, userId: 1, expenseDate: -1 }`.

---

## 23. API Architecture & Endpoint Specification

| Module | Method | Endpoint | Auth Required | Purpose / Request Payload | Expected Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | No | Create user account (`name`, `email`, `password`, `currency`) | `201 Created` + token + user object |
| **Auth** | `POST` | `/api/auth/login` | No | Authenticate user credentials (`email`, `password`) | `200 OK` + token + user object |
| **Auth** | `GET` | `/api/auth/me` | Yes | Retrieve authenticated user profile | `200 OK` + user profile |
| **Trips** | `POST` | `/api/trips` | Yes | Create a new trip (`destination`, `startDate`, `endDate`, etc.) | `201 Created` + trip object |
| **Trips** | `GET` | `/api/trips` | Yes | List all trips owned by the authenticated user | `200 OK` + array of trips |
| **Trips** | `GET` | `/api/trips/:id` | Yes | Get single trip details by ID | `200 OK` + trip object |
| **Trips** | `PUT` | `/api/trips/:id` | Yes | Update trip attributes (dates, budget, status, notes) | `200 OK` + updated trip object |
| **Trips** | `DELETE`| `/api/trips/:id` | Yes | Delete trip and cascade-purge linked itinerary and expenses | `200 OK` + deletion confirmation |
| **Dest** | `GET` | `/api/destinations/search` | No | Search geographic destinations (`?q=query`) | `200 OK` + array of matched places |
| **Dest** | `GET` | `/api/destinations/places` | No | Get nearby POIs (`?lat=..&lon=..&radius=..`) | `200 OK` + array of real OSM POIs |
| **Weather**| `GET` | `/api/weather` | No | Get real forecast (`?latitude=..&longitude=..&startDate=..`) | `200 OK` + normalized weather forecast |
| **Itinerary**| `POST` | `/api/trips/:tripId/itinerary/generate` | Yes | Generate deterministic weather-aware day-by-day plan | `200 OK` + saved itinerary object |
| **Itinerary**| `GET` | `/api/trips/:tripId/itinerary` | Yes | Retrieve existing trip itinerary | `200 OK` + itinerary object |
| **Itinerary**| `DELETE`| `/api/trips/:tripId/itinerary` | Yes | Explicitly delete itinerary for trip | `200 OK` + deletion message |
| **Budget** | `GET` | `/api/trips/:tripId/budget-estimate` | Yes | Get domestic heuristic budget estimate range | `200 OK` + estimate range & methodology |
| **Expense**| `POST` | `/api/trips/:tripId/expenses` | Yes | Record new trip expense (`amount`, `category`, `date`, `desc`) | `201 Created` + expense object |
| **Expense**| `GET` | `/api/trips/:tripId/expenses` | Yes | List chronological expenses for trip | `200 OK` + array of expense items |
| **Expense**| `GET` | `/api/trips/:tripId/expenses/:expenseId` | Yes | Retrieve specific expense record | `200 OK` + expense object |
| **Expense**| `PUT` | `/api/trips/:tripId/expenses/:expenseId` | Yes | Update expense record fields | `200 OK` + updated expense |
| **Expense**| `DELETE`| `/api/trips/:tripId/expenses/:expenseId` | Yes | Delete expense record | `200 OK` + deletion confirmation |
| **Expense**| `GET` | `/api/trips/:tripId/expenses/summary` | Yes | Dynamic analytics (total spent, remaining budget, categories) | `200 OK` + mathematical summary |

---

## 24. Module Description

### 24.1 Authentication Module
- **Purpose:** Manages user identity, account provisioning, and stateless JWT session generation.
- **Inputs:** User registration payload or login credentials.
- **Processing:** Validates email format, checks for duplicate accounts, hashes plaintext passwords with bcrypt, signs JWT tokens with a 7-day expiration.
- **Outputs:** JWT token and serialized user JSON (excluding password).

### 24.2 Trip Management Module
- **Purpose:** Provides comprehensive CRUD capabilities for traveler journeys.
- **Inputs:** Destination name, calendar start and end dates, traveler count, base currency, budget, notes.
- **Processing:** Validates inclusive calendar dates, calculates server-side duration, stores Mongoose documents, and enforces user isolation.
- **Outputs:** Stored trip documents with calculated duration.

### 24.3 Destination & Places Module
- **Purpose:** Resolves text searches into real coordinates and discovers authentic nearby attractions.
- **Inputs:** Search query string (for geocoding) or latitude/longitude coordinates (for POIs).
- **Processing:** Calls Nominatim API for geocoding; dispatches Overpass QL queries to OpenStreetMap for attractions; caches responses in-memory with a 1-hour TTL.
- **Outputs:** Verified geographic coordinates, display names, and ranked lists of attractions with OSM attribution.

### 24.4 Weather Module
- **Purpose:** Delivers location-specific weather forecasts for travel planning.
- **Inputs:** Geographic latitude, longitude, and date range.
- **Processing:** Fetches daily meteorological data from Open-Meteo, normalizes WMO weather codes into human-readable descriptions, and caches results with a 30-minute TTL.
- **Outputs:** Daily forecast objects containing maximum/minimum temperatures, precipitation sums, and weather conditions.

### 24.5 Itinerary Module
- **Purpose:** Generates a deterministic day-by-day travel schedule.
- **Inputs:** Target Trip ID.
- **Processing:** Coordinates destination POIs and weather forecasts. Sequences up to 3 non-duplicate POIs per day into Morning (`09:00–11:00`), Afternoon (`12:00–14:00`), and Evening (`16:00–18:00`) slots. Saves or updates the trip's Itinerary document.
- **Outputs:** Structured multi-day itinerary with weather context badges and heuristic time disclaimers.

### 24.6 Budget Estimation Module
- **Purpose:** Provides a transparent heuristic projection of domestic travel expenses.
- **Inputs:** Trip duration, traveler count, and destination.
- **Processing:** Evaluates whether the destination is domestic (India). Computes traveler-days (`duration * travelers`) and applies documented per-diem rates across budget, moderate, and luxury tiers.
- **Outputs:** Estimated budget range with itemized category breakdowns and explicit heuristic disclaimers.

### 24.7 Expense Management Module
- **Purpose:** Records and maintains user-entered on-the-road travel expenses.
- **Inputs:** Expense category, amount, currency, description, and date.
- **Processing:** Validates positive numerical values, enforces allowed categories, and stores records in MongoDB Atlas.
- **Outputs:** Persisted expense records tied to specific trip and user IDs.

### 24.8 Analytics Module
- **Purpose:** Computes real-time budget vs. actual spending metrics.
- **Inputs:** Trip budget and associated expense records.
- **Processing:** Sums expenditures matching the trip currency, calculates category subtotals, computes remaining budget (`budget - totalSpent`), and isolates cross-currency receipts.
- **Outputs:** Dynamic financial summary payload.

### 24.9 Frontend UI Module
- **Purpose:** Renders the responsive user interface and orchestrates user workflows.
- **Inputs:** User clicks, form inputs, and browser navigation events.
- **Processing:** Manages client-side routing, protected route guards, asynchronous API calls, and local storage tokens.
- **Outputs:** Reactive web pages, interactive tab panels, loading skeletons, and accessible alert dialogs.

---

## 25. UML Diagrams

All UML diagrams correspond directly to the implemented source code:

- **Figure 2: Use Case Diagram** (defined in [docs/diagrams/use-case.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/use-case.md))
- **Figure 3: Activity Diagram** (defined in [docs/diagrams/activity.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/activity.md))
- **Figure 4: Sequence Diagram — Login** (defined in [docs/diagrams/sequence-login.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/sequence-login.md))
- **Figure 5: Sequence Diagram — Trip Planning** (defined in [docs/diagrams/sequence-trip-planning.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/sequence-trip-planning.md))
- **Figure 6: Sequence Diagram — Expense Management** (defined in [docs/diagrams/sequence-expense.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/sequence-expense.md))
- **Figure 7: Class Diagram** (defined in [docs/diagrams/class-diagram.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/class-diagram.md))
- **Figure 8: Trip State Lifecycle Diagram** (defined in [docs/diagrams/state-diagram.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/state-diagram.md))

---

## 26. Data Flow Diagrams (DFD)

Data flow throughout the system is formally specified at three levels of abstraction:

- **Figure 9: DFD Level 0 — Context Diagram** (defined in [docs/diagrams/dfd-level-0.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/dfd-level-0.md))
- **Figure 10: DFD Level 1 — System Decomposition Diagram** (defined in [docs/diagrams/dfd-level-1.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/dfd-level-1.md))
- **Figure 11: DFD Level 2 — Subsystem Decomposition** (defined in [docs/diagrams/dfd-level-2.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/dfd-level-2.md))

---

## 27. Database / Entity-Relationship (ER) Representation

The entity-relationship model and schema associations are formally documented in [docs/diagrams/er-diagram.md](file:///c:/Users/rritu/OneDrive/Desktop/tripmate/docs/diagrams/er-diagram.md):
- **User (1) ── (N) Trip:** One user creates multiple trips via `Trip.userId`.
- **Trip (1) ── (1) Itinerary:** Each trip has at most one itinerary via unique index `{ tripId: 1, userId: 1 }`.
- **Trip (1) ── (N) Expense:** Each trip incurs multiple expenses linked via `Expense.tripId` and `Expense.userId`.

---

## 28. Security Design & Hardening

TripMate implements defense-in-depth security principles across the entire application stack:
1. **Password Hashing:** Passwords are cryptographically salted and hashed using bcrypt with 10 rounds of salt. Plaintext passwords are never stored or logged.
2. **Stateless JWT Authorization:** Protected endpoints require a valid `Bearer <token>` header signed with a strong server secret. Expired or forged tokens return `HTTP 401 Unauthorized`.
3. **Strict User Isolation:** Every query against Trips, Itineraries, and Expenses enforces `userId: req.user.userId`. Cross-user access attempts return `HTTP 404 Not Found` without disclosing resource existence.
4. **Cascade Deletion:** Deleting a trip triggers transactional cascade cleanup of associated itineraries and expenses, preventing orphaned sensitive data.
5. **HTTP Security Headers:** Express is protected by the `helmet()` middleware suite, mitigating XSS, clickjacking, and MIME-sniffing vulnerabilities.
6. **CORS Whitelisting:** Cross-Origin Resource Sharing is locked to the configured `CLIENT_URL` environment variable.
7. **Secrets Isolation:** All database URIs, passwords, and JWT secrets are stored strictly in `backend/.env`, verified as ignored by Git via `git check-ignore backend/.env`.
8. **Frontend Hygiene:** No database strings, private keys, or API tokens are bundled into the client distribution.
9. **Currency Protection:** Foreign currency expenses are never converted using synthetic rates; they are isolated in separate financial summaries.

---

## 29. Real Data, Estimated Data, and User Data Taxonomy

To prevent user deception and uphold academic integrity, TripMate explicitly categorizes all system data:

| Classification | Data Attributes | Source of Truth | Presentation Standard |
| :--- | :--- | :--- | :--- |
| **Real External Data** | Geographic coordinates, display names, OSM attribution | Nominatim API | Rendered with "© OpenStreetMap contributors" |
| **Real External Data** | Points of Interest, heritage sites, categories | OpenStreetMap Overpass API | Rendered without fabricated ratings, reviews, or prices |
| **Real External Data** | Temperatures, precipitation probabilities, WMO codes | Open-Meteo API | Rendered with "Weather data by Open-Meteo.com" |
| **Estimated Data** | Domestic budget ranges (min, base, max) | Heuristic domestic per-diem model | Labeled explicitly as "estimated" with methodology disclaimers |
| **Estimated Data** | Itinerary suggested time slots (Morning, Afternoon, Eve) | Documented planning heuristics | Labeled as suggested planning slots, not official operating hours |
| **User-Entered Data** | Account info, trip dates, travelers, budgets, expenses | Authenticated Traveler Input | Rendered as user-provided data; unbudgeted trips show null |

---

## 30. UI Screenshot Documentation

The user interface of TripMate was built with React 19, Vite, and Tailwind CSS. The following placeholders designate the visual views verified during Phase 8 and Phase 9:

- **[Insert Screenshot — Figure 13: Login Page]**  
  *Displays clean email and password fields, validation warnings, and switch-to-register link.*
- **[Insert Screenshot — Figure 14: Register Page]**  
  *Displays user registration form with name, email, password, and preferred currency selector.*
- **[Insert Screenshot — Figure 15: Dashboard Page]**  
  *Shows user welcome banner, dynamic trip statistics (total, upcoming, completed), and trip cards with duration badges.*
- **[Insert Screenshot — Figure 16: Create Trip Page]**  
  *Shows destination autocomplete powered by Nominatim, date pickers, traveler counter, and budget inputs.*
- **[Insert Screenshot — Figure 17: Trip Details Overview]**  
  *Displays destination hero banner, calculated duration, travel dates, status badge, and tabbed navigation.*
- **[Insert Screenshot — Figure 18: Destination & Places Tab]**  
  *Renders real OSM attraction cards with categories, coordinates, and OpenStreetMap attribution.*
- **[Insert Screenshot — Figure 19: Weather Forecast Tab]**  
  *Displays multi-day forecast cards with temperature ranges, precipitation probabilities, and weather condition badges.*
- **[Insert Screenshot — Figure 20: Itinerary Planner Tab]**  
  *Shows day-by-day scheduled attractions with suggested time slots, daily weather context, and disclaimer banner.*
- **[Insert Screenshot — Figure 21: Budget Estimator Tab]**  
  *Presents transparent domestic budget ranges (budget, moderate, luxury tiers) with per-diem breakdown.*
- **[Insert Screenshot — Figure 22: Expense Manager & Analytics Tab]**  
  *Displays budget vs. actual progress bar, category spending cards, multi-currency notices, and chronological expense list.*
- **[Insert Screenshot — Figure 23: Edit Trip Page]**  
  *Allows modification of trip dates, status, budget, and notes with immediate persistence.*

---

## 31. Testing Strategy

The quality assurance strategy for TripMate spanned all 10 phases of development:
1. **Unit & Service Validation:** Direct verification of date math, duration calculations, currency segregation, and heuristic budget formulas.
2. **API Endpoint Testing:** Dedicated automated scripts exercising all REST endpoints using genuine HTTP requests against a live Express server.
3. **Database Integration Testing:** Validation against a live MongoDB Atlas cloud cluster verifying schema constraints, compound indexes, and cascade deletions.
4. **External API Resilience Testing:** Testing Nominatim, Overpass API, and Open-Meteo responses with network retry loops, rate-limit awareness, and TTL caching.
5. **Security & Abuse Hardening:** Validating malformed ObjectIds, missing JWTs, tampered tokens, and cross-user isolation across all 11 protected routes.
6. **Frontend Integration & Build Validation:** Testing route guards, error boundaries, component mounting, and production compilation via `npm run build`.
7. **Regression Testing:** Automated re-execution of test suites from Phases 2 through 8 to guarantee zero defects were introduced.

---

## 32. Comprehensive Test Cases Table

The following test case table documents the actual observed results from the master integration suite:

| Test ID | Module | Test Scenario | Input / Trigger | Expected Result | Actual Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Auth | Registration & Duplicate Email | Register valid user & duplicate email | 1st returns HTTP 201; 2nd returns HTTP 400 | HTTP 201 on create; HTTP 400 on duplicate | **PASS** |
| **AUTH-02** | Auth | Login & Credential Verification | Valid credentials vs. invalid password | Valid returns JWT; invalid returns HTTP 401 | Correct: HTTP 200 + token; Bad pwd: HTTP 401 | **PASS** |
| **AUTH-03** | Auth | JWT Session via `/api/auth/me` | Valid Bearer token vs. missing token | Valid returns user profile; missing returns HTTP 401 | Profile received: HTTP 200; Missing: HTTP 401 | **PASS** |
| **AUTH-04** | Auth | Password Salt Hashing | Direct query on MongoDB Atlas `User` | Password hashed with bcrypt; plaintext absent | Password starts with `$2a$10$`; plaintext absent | **PASS** |
| **TRIP-01** | Trips | Trip Creation & Validation | Valid payload vs. missing fields | Valid returns HTTP 201; invalid returns HTTP 400 | Trip created: HTTP 201; Invalid: HTTP 400 | **PASS** |
| **TRIP-02** | Trips | Inclusive Duration Math | Dates: `2026-11-10` to `2026-11-14` | Duration equals 5 inclusive calendar days | Calculated duration: 5 days | **PASS** |
| **TRIP-03** | Trips | Field Updates & Persistence | `PUT /api/trips/:id` (budget: 40000) | HTTP 200 with updated fields reflected in Atlas | Budget: 40000, Status: ongoing | **PASS** |
| **DEST-01** | Dest | Nominatim Geocoding Search | `GET /api/destinations/search?q=Rishikesh` | Coordinates, display name, and OSM attribution | Resolved coordinates: `30.10865, 78.29162` | **PASS** |
| **DEST-02** | Dest | Overpass POI Retrieval | `GET /api/destinations/places?lat=..&lon=..` | Real OSM POIs; zero fake ratings or prices | Genuine OSM places returned with attribution | **PASS** |
| **WEATHER-01**| Weather | Open-Meteo Forecast | Real coordinates over trip dates | Real temperatures, weather codes, and precipitation | Real forecast data received and normalized | **PASS** |
| **WEATHER-02**| Weather | Coordinate & Date Validation | Out-of-bounds lat (195) and reversed dates | Both requests rejected with HTTP 400 | Invalid lat: HTTP 400; Reversed dates: HTTP 400 | **PASS** |
| **ITIN-01** | Itinerary | Deterministic Generation | `POST /api/trips/:id/itinerary/generate` | 5 days matching duration; max 3 places/day; 0 duplicates | 5 days; max 3 places/day; 15 unique POIs | **PASS** |
| **ITIN-02** | Itinerary | Planning Slots & Weather | Inspect Day 1 items for slots and weather | Suggested slots (Morning/Afternoon/Eve) + weather | Items have suggested slots; weather present | **PASS** |
| **ITIN-03** | Itinerary | Regeneration & Deletion | Re-POST generation followed by `DELETE` | Idempotent update on re-POST; HTTP 200 on DELETE | Regenerated without duplicate docs; deleted cleanly | **PASS** |
| **BUDGET-01** | Budget | Domestic Heuristic Estimation | `GET /api/trips/:id/budget-estimate` (Rishikesh) | "estimated" classification; min/base/max tiers | Min: ₹17.5k, Base: ₹35k, Max: ₹75k; labeled estimated | **PASS** |
| **BUDGET-02** | Budget | International Estimation Safety | `GET /api/trips/:id/budget-estimate` (Paris, EUR) | Safely handles unsupported regions without fake prices | `supported: false`; no fabricated foreign prices | **PASS** |
| **EXP-01** | Expenses| Expense CRUD Operations | Add, list, and update expenses | HTTP 201 on create; updated values in read | Created 2 expenses, updated description persisted | **PASS** |
| **EXP-02** | Expenses| Expense Validation Enforcement | Amount = 0, negative amount, bad category | All invalid payloads rejected with HTTP 400 | Zero: HTTP 400, Negative: HTTP 400, Bad cat: HTTP 400 | **PASS** |
| **CURR-01** | Expenses| Cross-Currency Expense Safety | Add $50 USD expense to INR trip | USD preserved unconverted; flag true; zero fake rates | INR spent: ₹4,000; USD recorded as $50; flag: true | **PASS** |
| **EXP-03** | Analytics| Expense Mathematical Exactness | Check `/expenses/summary` vs. manual sum | Spent: ₹4,000; Remaining: ₹36,000; Transport: ₹2,600 | Calculated sum matches API output exactly | **PASS** |
| **EXP-04** | Analytics| Unbudgeted Trip Transparency | `/expenses/summary` for unbudgeted trip | Budget is null; remaining is null; totalSpent is ₹850 | Budget: null, Remaining: null; no invented budget | **PASS** |
| **SEC-01** | Security| User Isolation (11 Endpoints) | User B attempts 11 cross-user operations | All 11 requests return HTTP 404 without leaking data | All 11 endpoints returned HTTP 404 | **PASS** |
| **SEC-02** | Security| API Abuse Hardening & Bad IDs | Non-existent ObjectId and malformed string | HTTP 404 responses; 0 server crashes or stack leaks | Non-existent: HTTP 404, Malformed: HTTP 404 | **PASS** |
| **SEC-03** | Security| Secrets & Git Ignore Integrity | Check `.env` ignore status and frontend source | `.env` ignored by Git; zero credentials in frontend | `backend/.env` ignored: true; Frontend clean: true | **PASS** |
| **TRIP-04** | Trips | Cascade Deletion of Resources | `DELETE /api/trips/:id` with itinerary & expenses | Trip, itinerary, and all expenses purged from Atlas | Cascade purged: 0 trips, 0 itineraries, 0 expenses | **PASS** |
| **UI-01** | Frontend| Pages & Route Architecture | Verify 6 required pages exist in `frontend/src/pages/`| All 6 pages present and export valid components | All 6 page components verified | **PASS** |
| **UI-02** | Frontend| ProtectedRoute Redirection | Inspect `ProtectedRoute.jsx` component | Redirects unauthenticated users to `/login` | Redirect `<Navigate to="/login" replace />` verified | **PASS** |
| **UI-03** | Frontend| Error Presentation & Retries | Inspect `ErrorMessage.jsx` component | Human-readable alert with optional retry action | Error alert presentation confirmed | **PASS** |
| **UI-04** | Frontend| Production Build Execution | Run `npm run build` in `frontend` | Zero compilation errors; production bundle created | Build succeeded in 4.05s; `dist/` created | **PASS** |
| **REG-01** | Regress | Full Phases 2–8 Regression | Run all prior phase validation scripts | 100% pass rate across all prior phases | All 7 regression suites passed cleanly | **PASS** |
| **REG-02** | Quality | Zero Dynamic Mock Data Audit | Scan codebase for dynamic mock data | Zero dynamic mock data, fake trips, or fake weather | 0 dynamic mock findings | **PASS** |

---

## 33. Integration Testing & Verification Summary

During the Phase 9 master integration test execution against the live MongoDB Atlas cluster and external APIs, all 31 matrix items were evaluated:
- **Total Matrix Tests Executed:** 31
- **Passed Tests:** 31
- **Failed Tests:** 0
- **Overall Integration Status:** **100% PASS RATE**

Automated cleanup verified that all temporary test users, trips, itineraries, and expenses were purged upon completion, leaving pre-existing application data untouched.

---

## 34. Phase 2–9 Regression Summary

Prior to Phase 10 documentation, regression suites across all preceding phases were re-verified:

| Phase Suite | Subsystem Verified | Executed Test Count | Result |
| :--- | :--- | :--- | :--- |
| **Phase 2** | User Registration, Login, JWT, bcrypt, Atlas DB | 11 Tests | **PASS (11/11)** |
| **Phase 3** | Trip CRUD, Duration Calculations, User Isolation | 17 Tests | **PASS (17/17)** |
| **Phase 4** | Nominatim Geocoding, Overpass POIs, OSM Attribution | Complete Suite | **PASS** |
| **Phase 5** | Open-Meteo Weather Forecast & WMO Code Normalization | Complete Suite | **PASS** |
| **Phase 6** | Deterministic Itinerary Engine & Weather Heuristics | 11 Tests | **PASS (11/11)** |
| **Phase 7** | Budget Estimator, Expenses CRUD, Analytics Summary | 11 Tests | **PASS (11/11)** |
| **Phase 8** | Frontend UI Integration, React Router, Page Mounting | 21 Tests | **PASS (21/21)** |
| **Phase 9** | Master System Integration & Security Hardening Matrix | 31 Tests | **PASS (31/31)** |

---

## 35. Results & Discussion

The implementation and verification of TripMate achieved all core engineering requirements:
1. **Authenticated Travel Management:** Users can reliably register, log in, create trips, configure travel dates, and manage their trip metadata with verified data isolation.
2. **Authentic External Data Integration:** Travel destinations and attractions are grounded in real geographic data from Nominatim and OpenStreetMap. Weather information reflects live Open-Meteo forecasts.
3. **Automated, Practical Scheduling:** Itineraries are generated deterministically, grouping attractions by proximity and weather compatibility with structured planning slots while preventing duplicate visits.
4. **Transparent Financial Management:** Travelers can benchmark domestic expenses using heuristic per-diem estimates and record actual expenditures with real-time budget tracking and currency safety.
5. **Robust System Security:** Passwords and tokens follow industry standards. Database credentials and private keys are completely isolated from source control and client bundles.

---

## 36. Limitations

In accordance with strict academic integrity, the following limitations of the current implementation are acknowledged:
1. **Heuristic Budget Estimation:** Budget projections are heuristic planning benchmarks based on standard domestic averages; they do not represent real-time hotel or airline market quotes.
2. **Domestic Scope Restriction:** The budget estimation heuristic is currently calibrated exclusively for domestic destinations in India. International trips return an explicit unsupported notice rather than generating fabricated foreign pricing.
3. **No Dynamic Currency Conversion:** In the absence of a live foreign exchange rate feed, cross-currency expenses are maintained in their native currency and excluded from the base currency sum to prevent misleading totals.
4. **Heuristic Itinerary Planning Times:** Suggested Morning, Afternoon, and Evening time slots represent general planning windows rather than official opening and closing hours for individual attractions.
5. **External API Dependencies:** System performance and data availability are subject to the uptime and community rate policies of OpenStreetMap Overpass and Open-Meteo.

---

## 37. Future Scope

The following enhancements represent logical extensions for future development:
1. **Live Foreign Exchange Integration:** Connect to a verified currency exchange API (e.g., Open Exchange Rates) to enable dynamic, authenticated multi-currency conversions.
2. **International Budget Models:** Develop calibrated per-diem heuristic models for major international travel corridors.
3. **Interactive Map Visualizations:** Integrate Leaflet or Mapbox to visually display destination markers, POI clusters, and daily travel routes.
4. **Export & Sharing Capabilities:** Provide PDF and iCalendar (.ics) exports for offline itinerary viewing and mobile calendar synchronization.
5. **Collaborative Group Travel:** Implement role-based shared trips enabling multiple travelers to contribute expenses and view shared itineraries.
6. **Push Notifications:** Introduce automated notifications for severe weather alerts impacting planned trip dates.

---

## 38. Conclusion

TripMate successfully demonstrates that travel planning, meteorological forecasting, itinerary generation, and financial tracking can be unified into a single, cohesive, and secure web application without relying on synthetic data or proprietary booking monopolies.

By combining React 19, Node.js, Express, MongoDB Atlas, OpenStreetMap, and Open-Meteo, TripMate delivers:
- A responsive, accessible frontend interface.
- A deterministic, weather-aware scheduling algorithm.
- Mathematically rigorous, currency-safe expense analytics.
- A secure 3-tier architecture with zero credential leakage.

The system meets all defined functional and non-functional requirements, verified through comprehensive end-to-end testing with a 100% pass rate.

---

## 39. References

1. **OpenStreetMap Foundation.** *OpenStreetMap API and Overpass API Documentation.*  
   Available: https://wiki.openstreetmap.org/wiki/Overpass_API
2. **Nominatim.** *Nominatim Geocoding API Documentation.*  
   Available: https://nominatim.org/release-docs/latest/api/Overview/
3. **Open-Meteo.** *Open-Meteo Weather Forecast API Documentation.*  
   Available: https://open-meteo.com/en/docs
4. **React Documentation.** *React 19 Documentation: Components, Hooks, and Architecture.*  
   Available: https://react.dev/
5. **Vite Team.** *Vite: Next Generation Frontend Tooling.*  
   Available: https://vite.dev/
6. **Express Team.** *Express 4.x API Reference.*  
   Available: https://expressjs.com/en/4x/api.html
7. **MongoDB Inc.** *Mongoose ODM Documentation (Version 8).*  
   Available: https://mongoosejs.com/docs/
8. **Auth0 / IETF.** *RFC 7519: JSON Web Token (JWT) Specification.*  
   Available: https://datatracker.ietf.org/doc/html/rfc7519
9. **bcrypt.js.** *Optimized bcrypt in JavaScript with zero dependencies.*  
   Available: https://github.com/dcodeIO/bcrypt.js
10. **Tailwind Labs.** *Tailwind CSS Documentation (v3).*  
    Available: https://tailwindcss.com/docs
11. **Sommerville, Ian.** *Software Engineering (10th Edition).* Pearson, 2015.
12. **Pressman, Roger S., and Maxim, Bruce R.** *Software Engineering: A Practitioner's Approach (9th Edition).* McGraw-Hill, 2019.

---
**[END OF FINAL PROJECT REPORT]**
