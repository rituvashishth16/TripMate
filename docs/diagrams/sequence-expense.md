# Figure 6 — Sequence Diagram: Expense Management & Dynamic Summary Analytics

```mermaid
sequenceDiagram
    autonumber
    actor User as Traveler
    participant UI as Expense Manager (React)
    participant API as Express Router
    participant AuthMW as Auth Middleware
    participant ExpCtrl as expenseController
    participant ExpSvc as expenseService
    participant DB as MongoDB Atlas

    User->>UI: Submit Expense Form (Category: "transport", Amount: 2600, Date: "2026-11-10", Description: "Train Tickets")
    UI->>API: POST /api/trips/:tripId/expenses (Bearer Token)
    API->>AuthMW: Validate JWT
    AuthMW-->>API: req.user
    API->>ExpCtrl: createExpense(req, res)
    ExpCtrl->>ExpSvc: createExpense(userId, tripId, body)
    
    ExpSvc->>DB: Trip.findOne({ _id: tripId, userId })
    DB-->>ExpSvc: Trip { currency: "INR", budget: 40000, ... }
    
    ExpSvc->>ExpSvc: validateExpenseInput(data) (positive number, allowed category)
    ExpSvc->>DB: Expense.create({ tripId, userId, category, amount, currency, description, expenseDate })
    DB-->>ExpSvc: Saved Expense Document
    ExpSvc-->>ExpCtrl: New Expense Instance
    ExpCtrl-->>API: 201 Created { success: true, expense }
    API-->>UI: 201 Created Response

    Note over UI: Automatically trigger summary refresh

    UI->>API: GET /api/trips/:tripId/expenses/summary (Bearer Token)
    API->>AuthMW: Validate JWT
    AuthMW-->>API: req.user
    API->>ExpCtrl: getExpenseSummary(req, res)
    ExpCtrl->>ExpSvc: getExpenseSummary(userId, tripId)

    ExpSvc->>DB: Trip.findOne({ _id: tripId, userId })
    DB-->>ExpSvc: Trip
    ExpSvc->>DB: Expense.find({ tripId, userId })
    DB-->>ExpSvc: All Trip Expenses List

    Note over ExpSvc: Exact Mathematical Calculation:<br/>1. Sum amounts matching trip base currency<br/>2. Aggregate spending per category<br/>3. Flag unconverted foreign expenses separately<br/>4. Compute remaining budget (budget - totalSpent)

    ExpSvc-->>ExpCtrl: Summary Object { budget, totalSpent, remaining, categoryTotals, ... }
    ExpCtrl-->>API: 200 OK { success: true, summary }
    API-->>UI: Dynamic Summary Data
    UI->>User: Update Budget vs Actual Progress Bar, Category Cards, and Expense List
```
