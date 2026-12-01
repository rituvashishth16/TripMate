# Figure 5 — Sequence Diagram: Trip Planning & Deterministic Itinerary Generation

```mermaid
sequenceDiagram
    autonumber
    actor User as Traveler
    participant UI as TripDetails Page (React)
    participant API as Express Router
    participant AuthMW as Auth Middleware
    participant ItinCtrl as itineraryController
    participant ItinSvc as itineraryService
    participant DestSvc as destinationService
    participant WeathSvc as weatherService
    participant Overpass as OSM Overpass API
    participant OpenMeteo as Open-Meteo API
    participant DB as MongoDB Atlas

    User->>UI: Click "Generate Itinerary" on Trip Details
    UI->>API: POST /api/trips/:tripId/itinerary/generate (Header: Bearer Token)
    API->>AuthMW: Verify JWT Token
    AuthMW-->>API: req.user { userId, ... }
    API->>ItinCtrl: generateItinerary(req, res)
    ItinCtrl->>ItinSvc: generateItinerary(userId, tripId)

    ItinSvc->>DB: Trip.findOne({ _id: tripId, userId })
    DB-->>ItinSvc: Trip { destination, startDate, endDate, duration, ... }

    par Resolve Coordinates & POIs
        ItinSvc->>DestSvc: searchDestinations(destination)
        DestSvc-->>ItinSvc: Coordinates [lat, lon]
        ItinSvc->>DestSvc: getPlacesNearby(lat, lon, 5000)
        DestSvc->>Overpass: POST query (tourism, historic, natural, leisure)
        Overpass-->>DestSvc: Raw OSM Nodes & Ways
        DestSvc-->>ItinSvc: Filtered & Ranked Unique POIs
    and Fetch Real Weather Forecast
        ItinSvc->>WeathSvc: getWeatherForecast(lat, lon, startDate, endDate)
        WeathSvc->>OpenMeteo: GET /v1/forecast (daily codes, max/min temps, precip)
        OpenMeteo-->>WeathSvc: Meteorological Timeseries
        WeathSvc-->>ItinSvc: Weather Context Map by Date
    end

    Note over ItinSvc: Deterministic Planning Algorithm:<br/>1. Distribute real POIs (max 3/day)<br/>2. Assign Morning, Afternoon, Evening slots<br/>3. Weather-aware indoor/outdoor arrangement<br/>4. Ensure 0 duplicates and OSM attribution

    ItinSvc->>DB: Itinerary.findOneAndUpdate({ tripId, userId }, { days }, { upsert: true })
    DB-->>ItinSvc: Saved Itinerary Document
    ItinSvc-->>ItinCtrl: Itinerary Model Instance
    ItinCtrl-->>API: 200 OK { success: true, itinerary }
    API-->>UI: Itinerary Payload
    UI->>User: Render Day-by-Day Cards with Places & Weather Badges
```
