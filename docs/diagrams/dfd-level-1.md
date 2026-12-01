# Figure 10 — DFD Level 1: System Decomposition Diagram

```mermaid
flowchart TD
    User([Traveler])
    OSM([Nominatim / Overpass APIs])
    Meteo([Open-Meteo API])

    subgraph DataStores [Data Stores]
        D1[(D1: Users)]
        D2[(D2: Trips)]
        D3[(D3: Itineraries)]
        D4[(D4: Expenses)]
    end

    subgraph Processes [Processes]
        P1[1.0<br/>Authentication & Profile]
        P2[2.0<br/>Trip Management]
        P3[3.0<br/>Destination & POI Services]
        P4[4.0<br/>Meteorological Forecasting]
        P5[5.0<br/>Itinerary Engine]
        P6[6.0<br/>Budget Estimator]
        P7[7.0<br/>Expense Tracking]
        P8[8.0<br/>Analytics & Summary]
    end

    User -->|Credentials| P1
    P1 -->|User Record| D1
    D1 -->|User Verification| P1
    P1 -->|JWT & Profile| User

    User -->|Trip Form Data| P2
    P2 -->|Save/Update Trip| D2
    D2 -->|Trip Details & Duration| P2
    P2 -->|Trip Cards & Metadata| User

    User -->|Destination Query| P3
    P3 -->|Geocode/POI Query| OSM
    OSM -->|Coordinates & POIs| P3
    P3 -->|Place Cards & Attributions| User

    P2 -.->|Coordinates & Dates| P4
    P4 -->|Forecast Query| Meteo
    Meteo -->|Weather Timeseries| P4
    P4 -->|Weather Summary| User

    User -->|Generate Request| P5
    P5 -->|Read Trip Details| D2
    P5 -->|Query POIs| P3
    P5 -->|Query Weather| P4
    P5 -->|Save Itinerary| D3
    D3 -->|Retrieve Itinerary| P5
    P5 -->|Structured Itinerary Days| User

    User -->|Request Estimate| P6
    P6 -->|Read Trip Duration/Travelers| D2
    P6 -->|Domestic Heuristic Range| User

    User -->|Expense Data| P7
    P7 -->|Save/Update Expense| D4
    D4 -->|List Expenses| P7
    P7 -->|Expense Receipts| User

    User -->|Request Analytics| P8
    P8 -->|Read Trip Budget| D2
    P8 -->|Read Trip Expenses| D4
    P8 -->|Dynamic Spent vs Budget| User
```
