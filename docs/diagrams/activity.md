# Figure 3 — Activity Diagram

```mermaid
stateDiagram-v2
    [*] --> Start
    Start --> CheckAuth : User visits TripMate

    state CheckAuth <<choice>>
    CheckAuth --> Login : Unauthenticated
    CheckAuth --> Dashboard : Has valid JWT

    Login --> Authenticate : Submit Credentials
    Authenticate --> Dashboard : Success (JWT saved)
    Authenticate --> Login : Failure (401 Error)

    Dashboard --> CreateTrip : Click "New Trip"
    Dashboard --> SelectTrip : Select Existing Trip

    state CreateTrip {
        [*] --> InputTripInfo
        InputTripInfo --> SearchDestination : Type Query
        SearchDestination --> SelectCoordinates : Pick Nominatim Result
        SelectCoordinates --> SubmitTripForm : Set Dates, Travelers, Currency, Budget
        SubmitTripForm --> SaveTripDB : POST /api/trips
        SaveTripDB --> [*]
    }

    CreateTrip --> SelectTrip : Redirect to Trip Details

    state SelectTrip {
        [*] --> LoadOverview : Fetch Trip by ID
        LoadOverview --> ExploreTabs

        state ExploreTabs {
            [*] --> PlacesTab
            [*] --> WeatherTab
            [*] --> ItineraryTab
            [*] --> BudgetTab
            [*] --> ExpensesTab

            PlacesTab --> FetchPOIs : Query Overpass
            WeatherTab --> FetchForecast : Query Open-Meteo
            
            ItineraryTab --> CheckItineraryExist
            state CheckItineraryExist <<choice>>
            CheckItineraryExist --> RenderItinerary : Found
            CheckItineraryExist --> GeneratePrompt : Not Found
            GeneratePrompt --> TriggerGeneration : Click "Generate Itinerary"
            TriggerGeneration --> RenderItinerary : Deterministic Build & Saved

            BudgetTab --> FetchEstimate : Domestic / International Check
            FetchEstimate --> DisplayTiers : Show Min / Base / Max Range

            ExpensesTab --> ExpenseAction
            state ExpenseAction <<choice>>
            ExpenseAction --> AddExpense : Fill Form (Category, Amount, Date)
            ExpenseAction --> EditExpense : Update Expense
            ExpenseAction --> DeleteExpense : Remove Expense
            AddExpense --> RefreshSummary
            EditExpense --> RefreshSummary
            DeleteExpense --> RefreshSummary
            RefreshSummary --> DisplayAnalytics : Dynamic Budget vs Actual
        }
    }

    SelectTrip --> EditTrip : User Edits Trip Metadata
    SelectTrip --> DeleteTrip : User Confirms Trip Deletion
    DeleteTrip --> CascadePurge : Purge Trip, Itinerary, Expenses
    CascadePurge --> Dashboard

    Dashboard --> Logout : Click Logout
    Logout --> Login : Clear Storage & Token
    Login --> [*]
```
