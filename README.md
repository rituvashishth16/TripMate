# TripMate

TripMate is a full-stack smart travel planning and expense management web application.

## Architecture

TripMate follows a clean 3-Tier Architecture:
- **Presentation Tier**: React 18, Vite, Tailwind CSS, Lucide React, Axios
- **Application Tier**: Node.js, Express.js
- **Data Tier**: MongoDB Atlas

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

### Running Locally

Both the backend and frontend are designed to run independently:

- **Backend**:
  ```bash
  cd backend
  npm run dev
  ```
  Runs on `http://localhost:5000` (or `PORT` specified in `.env`).

- **Frontend**:
  ```bash
  cd frontend
  npm run dev
  ```
  Runs on `http://localhost:5173`.
