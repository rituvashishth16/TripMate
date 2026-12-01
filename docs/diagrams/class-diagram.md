# Figure 7 — Class & Architecture Diagram

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String name
        +String email
        +String password
        +String currency
        +String bio
        +Date createdAt
        +Date updatedAt
        +comparePassword(candidatePassword) Boolean
        +toJSON() Object
    }

    class Trip {
        +ObjectId _id
        +ObjectId userId
        +String destination
        +Date startDate
        +Date endDate
        +Number travelers
        +String currency
        +Number budget
        +String status
        +String notes
        +Date createdAt
        +Date updatedAt
        +duration Number
        +toJSON() Object
    }

    class Itinerary {
        +ObjectId _id
        +ObjectId tripId
        +ObjectId userId
        +Array~ItineraryDay~ days
        +Date createdAt
        +Date updatedAt
        +toJSON() Object
    }

    class ItineraryDay {
        +Number dayNumber
        +String date
        +WeatherContext weatherContext
        +Array~ItineraryItem~ items
    }

    class ItineraryItem {
        +String placeId
        +Number osmId
        +String placeName
        +String category
        +Number latitude
        +Number longitude
        +String suggestedStartTime
        +String suggestedEndTime
        +String weatherContext
        +String source
    }

    class WeatherContext {
        +String date
        +Number weatherCode
        +String description
        +Number temperatureMax
        +Number temperatureMin
        +Number precipitationSum
        +Number precipitationProbabilityMax
        +Number windSpeedMax
    }

    class Expense {
        +ObjectId _id
        +ObjectId tripId
        +ObjectId userId
        +String category
        +Number amount
        +String currency
        +String description
        +Date expenseDate
        +Date createdAt
        +Date updatedAt
        +toJSON() Object
    }

    class AuthService {
        +register(name, email, password, currency, bio)
        +login(email, password)
        +generateToken(user)
    }

    class TripService {
        +createTrip(userId, data)
        +getUserTrips(userId)
        +getTripById(userId, tripId)
        +updateTrip(userId, tripId, data)
        +deleteTrip(userId, tripId)
    }

    class DestinationService {
        +searchDestinations(query)
        +getPlacesNearby(lat, lon, radius)
    }

    class WeatherService {
        +getWeatherForecast(lat, lon, startDate, endDate)
    }

    class ItineraryService {
        +generateItinerary(userId, tripId)
        +getItinerary(userId, tripId)
        +deleteItinerary(userId, tripId)
    }

    class BudgetService {
        +estimateTripBudget(userId, tripId)
        +isIndianDestination(destinationStr)
    }

    class ExpenseService {
        +createExpense(userId, tripId, data)
        +getExpenses(userId, tripId)
        +getExpenseById(userId, tripId, expenseId)
        +updateExpense(userId, tripId, expenseId, data)
        +deleteExpense(userId, tripId, expenseId)
        +getExpenseSummary(userId, tripId)
    }

    User "1" --> "*" Trip : creates
    Trip "1" --> "1" Itinerary : possesses
    Trip "1" --> "*" Expense : incurs
    Itinerary *-- "*" ItineraryDay
    ItineraryDay *-- "*" ItineraryItem
    ItineraryDay o-- "0..1" WeatherContext

    TripService ..> Trip
    AuthService ..> User
    ItineraryService ..> Itinerary
    ItineraryService ..> DestinationService
    ItineraryService ..> WeatherService
    ExpenseService ..> Expense
    BudgetService ..> Trip
```
