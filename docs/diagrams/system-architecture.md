# Figure 1 — System Architecture

```mermaid
graph TD
    subgraph Client_Layer [Presentation Layer: Client Browser]
        UI[React 19 SPA + Vite + Tailwind CSS]
        Router[React Router DOM]
        AuthCtx[AuthContext & localStorage]
        ApiClient[Axios HTTP Client]
        UI --> Router
        Router --> AuthCtx
        AuthCtx --> ApiClient
    end

    subgraph Server_Layer [Application Layer: Node.js & Express Backend]
        API[Express App /api]
        Security[Helmet & CORS Middleware]
        AuthMW[JWT Auth Middleware]
        
        API --> Security
        Security --> AuthMW
        
        subgraph Controllers [Controllers Layer]
            AC[authController]
            TC[tripController]
            DC[destinationController]
            WC[weatherController]
            IC[itineraryController]
            BC[budgetController]
            EC[expenseController]
        end
        
        subgraph Services [Service & Business Logic Layer]
            AS[authService / jwt.js]
            TS[tripService]
            DS[destinationService]
            WS[weatherService]
            IS[itineraryService]
            BS[budgetService]
            ES[expenseService]
            Cache[(In-Memory Cache TTL)]
        end
        
        AuthMW --> Controllers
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

    subgraph External_Services [External Data Providers - Real APIs]
        Nom[Nominatim API\nGeocoding & Autocomplete]
        Overpass[OpenStreetMap Overpass API\nPoints of Interest POIs]
        Meteo[Open-Meteo API\nMeteorological Forecasts]
    end

    subgraph Database_Layer [Data Layer: MongoDB Atlas Cloud Cluster]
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
    Services --> Mongoose
```
