# Figure 9 — DFD Level 0: Context Diagram

```mermaid
flowchart TD
    User([Traveler / Client Browser])
    Nominatim([Nominatim Geocoding API])
    Overpass([OpenStreetMap Overpass API])
    OpenMeteo([Open-Meteo Weather API])

    TripMate[0.0<br/>TripMate Smart Travel Planner System]

    User -->|Registration & Login Credentials| TripMate
    User -->|Trip Details & Budget Target| TripMate
    User -->|Destination Query & Radius| TripMate
    User -->|Expense Entries Category, Amount, Date| TripMate
    User -->|Itinerary Generation Trigger| TripMate

    TripMate -->|Auth Token & User Profile| User
    TripMate -->|Trip Summaries & Duration| User
    TripMate -->|Structured Day-by-Day Itinerary| User
    TripMate -->|Heuristic Budget Estimates| User
    TripMate -->|Expense Analytics & Budget Progress| User
    TripMate -->|Weather Badges & Real POI Cards| User

    TripMate -->|Geocoding Query Address/City| Nominatim
    Nominatim -->|Coordinates lat/lon & Display Name| TripMate

    TripMate -->|Bounding Box / Radius Query| Overpass
    Overpass -->|Raw OpenStreetMap POIs| TripMate

    TripMate -->|Coordinates & Calendar Date Range| OpenMeteo
    OpenMeteo -->|Meteorological Timeseries & WMO Codes| TripMate
```
