# Figure 4 — Sequence Diagram: User Authentication & Session Rehydration

```mermaid
sequenceDiagram
    autonumber
    actor User as Traveler
    participant UI as Login Page (React)
    participant AuthCtx as AuthContext
    participant API as Express Router (/api/auth)
    participant Ctrl as authController
    participant Model as User Model (Mongoose)
    participant DB as MongoDB Atlas
    participant JWT as JWT Utility (jwt.js)

    User->>UI: Enter Email & Password, click "Sign In"
    UI->>AuthCtx: login(email, password)
    AuthCtx->>API: POST /api/auth/login { email, password }
    API->>Ctrl: login(req, res, next)
    Ctrl->>Model: findOne({ email }).select('+password')
    Model->>DB: Query User by lowercase email
    DB-->>Model: User Document (including password hash)
    Model-->>Ctrl: User instance

    alt User Not Found
        Ctrl-->>API: 401 Unauthorized ("Invalid email or password")
        API-->>AuthCtx: 401 Error Response
        AuthCtx-->>UI: Display Error Message
    else User Exists
        Ctrl->>Model: comparePassword(password)
        Model->>Model: bcrypt.compare(candidate, storedHash)
        
        alt Password Mismatch
            Model-->>Ctrl: false
            Ctrl-->>API: 401 Unauthorized ("Invalid email or password")
            API-->>AuthCtx: 401 Error Response
            AuthCtx-->>UI: Display Error Message
        else Password Valid
            Model-->>Ctrl: true
            Ctrl->>JWT: generateToken(user)
            JWT-->>Ctrl: signed JWT token
            Ctrl->>Model: user.toJSON() (strips password & __v)
            Model-->>Ctrl: Safe user profile
            Ctrl-->>API: 200 OK { success: true, token, user }
            API-->>AuthCtx: 200 OK Response
            AuthCtx->>AuthCtx: localStorage.setItem('tripmate_token', token)
            AuthCtx->>AuthCtx: setUser(user)
            AuthCtx-->>UI: Login Successful
            UI->>User: Redirect to /dashboard
        end
    end
```
