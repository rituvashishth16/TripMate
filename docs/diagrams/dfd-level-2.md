# Figure 11 — DFD Level 2: Subsystem Decomposition

### 11A. Trip Management Subsystem (Process 2.0)
```mermaid
flowchart TD
    User([Traveler])
    D2[(D2: Trips)]
    D3[(D3: Itineraries)]
    D4[(D4: Expenses)]

    subgraph Process_2 [2.0 Trip Management]
        P2_1[2.1<br/>Validate Trip Input & Dates]
        P2_2[2.2<br/>Compute Inclusive Duration]
        P2_3[2.3<br/>Persist Trip Document]
        P2_4[2.4<br/>Query User-Isolated Trips]
        P2_5[2.5<br/>Update Trip Metadata]
        P2_6[2.6<br/>Cascade Delete Coordinator]
    end

    User -->|POST Trip Data| P2_1
    P2_1 -->|Start & End Dates| P2_2
    P2_2 -->|Duration & Validated Payload| P2_3
    P2_3 -->|Insert Document| D2
    P2_3 -->|Created Trip Confirmation| User

    User -->|GET /trips or /trips/:id| P2_4
    D2 -->|Fetch Owned Trips| P2_4
    P2_4 -->|Return Trips List| User

    User -->|PUT /trips/:id| P2_5
    P2_5 -->|Update Fields| D2
    P2_5 -->|Updated Trip| User

    User -->|DELETE /trips/:id| P2_6
    P2_6 -->|1. Purge Trip| D2
    P2_6 -->|2. Purge Linked Itinerary| D3
    P2_6 -->|3. Purge Linked Expenses| D4
    P2_6 -->|Deletion Status| User
```

### 11B. Expense Tracking & Analytics Subsystem (Process 7.0 & 8.0)
```mermaid
flowchart TD
    User([Traveler])
    D2[(D2: Trips)]
    D4[(D4: Expenses)]

    subgraph Process_7_8 [Expense & Analytics Engine]
        P7_1[7.1<br/>Validate Category & Amount]
        P7_2[7.2<br/>Record Expense in Atlas]
        P7_3[7.3<br/>Retrieve & Filter Expenses]
        P8_1[8.1<br/>Currency Segregation & Isolation]
        P8_2[8.2<br/>Category-Wise Spending Aggregator]
        P8_3[8.3<br/>Remaining Budget Computer]
    end

    User -->|Category, Amount, Date| P7_1
    P7_1 -->|Valid Payload| P7_2
    P7_2 -->|Save Document| D4
    P7_2 -->|HTTP 201 Response| User

    User -->|GET /expenses| P7_3
    D4 -->|Query by tripId & userId| P7_3
    P7_3 -->|Chronological Expense List| User

    User -->|GET /expenses/summary| P8_1
    D2 -->|Trip Currency & Target Budget| P8_1
    D4 -->|All Trip Expenses| P8_1

    P8_1 -->|Trip Currency Expenses| P8_2
    P8_1 -->|Foreign Currency Items| P8_3
    P8_2 -->|Category Totals & Spent Sum| P8_3
    P8_3 -->|Budget, Spent, Remaining, Breakdown| User
```
