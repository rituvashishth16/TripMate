import React from 'react';
import { Compass } from 'lucide-react';

function App() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
      <div className="max-w-md w-full text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sky-500 text-white shadow-md">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          TripMate
        </h1>
        <p className="text-sm text-slate-600">
          Smart Travel Planning & Expense Management
        </p>
        <div className="pt-2">
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Phase 1 Scaffolding Ready
          </span>
        </div>
      </div>
    </main>
  );
}

export default App;
