# Figure 8 — Trip State Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> Planned : User Creates Trip (Default Status)

    state Planned {
        [*] --> DraftReady
        DraftReady --> DestinationAttached : Geocoding Configured
        DestinationAttached --> ItineraryGenerated : Auto-Plan Generated
        ItineraryGenerated --> BudgetConfigured : Set Target Budget
    }

    Planned --> Ongoing : Start Date Arrives / User Updates Status (PUT /api/trips/:id)
    
    state Ongoing {
        [*] --> ActiveTrip
        ActiveTrip --> IncurringExpenses : Add Daily Expenses
        IncurringExpenses --> TrackingAnalytics : Live Budget Monitoring
        TrackingAnalytics --> IncurringExpenses : More Receipts Added
    }

    Ongoing --> Completed : Trip End Date Passes / User Sets Status = 'completed'
    
    state Completed {
        [*] --> FinalReview
        FinalReview --> ArchiveAnalytics : Final Summary & Overspend Review
    }

    Planned --> Cancelled_Deleted : User Deletes Trip (DELETE /api/trips/:id)
    Ongoing --> Cancelled_Deleted : User Deletes Trip (DELETE /api/trips/:id)
    Completed --> Cancelled_Deleted : User Deletes Trip (DELETE /api/trips/:id)

    state Cancelled_Deleted {
        [*] --> CascadePurge
        CascadePurge --> ItineraryRemoved : Delete Linked Itinerary
        CascadePurge --> ExpensesRemoved : Delete Linked Expenses
        CascadePurge --> TripRemoved : Purge Trip Record
    }

    Cancelled_Deleted --> [*]
```
