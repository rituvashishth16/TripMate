# Figure 12 — Database & Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ TRIP : "creates (1 to N)"
    USER ||--o{ ITINERARY : "owns (1 to N)"
    USER ||--o{ EXPENSE : "records (1 to N)"
    TRIP ||--o| ITINERARY : "possesses (1 to 1)"
    TRIP ||--o{ EXPENSE : "incurs (1 to N)"

    USER {
        ObjectId _id PK "Unique identifier"
        String name "User display name (2-50 chars)"
        String email UK "Unique lowercase email"
        String password "Bcrypt hashed password (10 salt rounds)"
        String currency "Preferred currency (INR, USD, EUR, GBP)"
        String bio "Optional bio (max 250 chars)"
        Date createdAt "Mongoose timestamp"
        Date updatedAt "Mongoose timestamp"
    }

    TRIP {
        ObjectId _id PK "Unique identifier"
        ObjectId userId FK "Reference to USER"
        String destination "Destination location string"
        Date startDate "Inclusive start date"
        Date endDate "Inclusive end date"
        Number travelers "Number of travelers (min 1)"
        String currency "Trip currency (INR, USD, EUR, GBP)"
        Number budget "Target budget amount (min 0)"
        String status "Enum: planned, ongoing, completed"
        String notes "Optional trip notes (max 500 chars)"
        Number duration "Virtual: calculated inclusive days"
        Date createdAt "Mongoose timestamp"
        Date updatedAt "Mongoose timestamp"
    }

    ITINERARY {
        ObjectId _id PK "Unique identifier"
        ObjectId tripId FK "Reference to TRIP (Index)"
        ObjectId userId FK "Reference to USER (Index)"
        Array days "Embedded array of itineraryDaySchema"
        Date createdAt "Mongoose timestamp"
        Date updatedAt "Mongoose timestamp"
    }

    EXPENSE {
        ObjectId _id PK "Unique identifier"
        ObjectId tripId FK "Reference to TRIP (Compound Index)"
        ObjectId userId FK "Reference to USER (Compound Index)"
        String category "transport, accommodation, food, activities, shopping, other"
        Number amount "Positive float (min 0.01)"
        String currency "Currency code (INR, USD, EUR, GBP)"
        String description "Expense memo (max 250 chars)"
        Date expenseDate "Calendar date of expenditure"
        Date createdAt "Mongoose timestamp"
        Date updatedAt "Mongoose timestamp"
    }
```
