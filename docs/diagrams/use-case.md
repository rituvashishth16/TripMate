# Figure 2 — Use Case Diagram

```mermaid
flowchart LR
    User((Authenticated Traveler))
    Visitor((Unauthenticated Visitor))
    OSM((Nominatim / OpenStreetMap))
    Meteo((Open-Meteo Service))

    subgraph TripMate_System [TripMate Travel Planning & Expense Management System]
        UC1([Register Account])
        UC2([Login / Authenticate])
        UC3([Manage Profile / View Me])
        UC4([Create Trip with Destination])
        UC5([Search Destination Geocoding])
        UC6([View Trips & Trip Details])
        UC7([Update Trip Details / Budget])
        UC8([Delete Trip & Cascade Purge])
        UC9([Explore Real POIs])
        UC10([View Forecast Weather])
        UC11([Generate Automatic Itinerary])
        UC12([Delete / Regenerate Itinerary])
        UC13([View Heuristic Budget Estimate])
        UC14([Create Actual Expense])
        UC15([List / Filter Trip Expenses])
        UC16([Update / Delete Expense])
        UC17([View Expense Analytics & Summary])
        UC18([Logout])
    end

    Visitor --> UC1
    Visitor --> UC2
    
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC11
    User --> UC12
    User --> UC13
    User --> UC14
    User --> UC15
    User --> UC16
    User --> UC17
    User --> UC18

    UC5 -.->|Queries Coordinates| OSM
    UC9 -.->|Queries POIs| OSM
    UC10 -.->|Fetches Daily Forecast| Meteo
    UC11 -.->|Includes POIs| OSM
    UC11 -.->|Includes Forecast| Meteo
```
