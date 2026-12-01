import React from 'react';
import { Calculator, Info, AlertTriangle, ShieldCheck, Home, Utensils, Car, Ticket } from 'lucide-react';

const BudgetSummary = ({ estimate }) => {
  if (!estimate) return null;

  if (estimate.supported === false) {
    return (
      <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6 my-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-base font-bold text-amber-900">
              International Destination Notice
            </h4>
            <p className="text-sm text-amber-800 mt-1">
              {estimate.message ||
                'Budget estimation heuristics are calibrated for domestic destinations in India. International cost estimates are unavailable in this phase without real-time exchange rates and localized pricing.'}
            </p>
            <p className="text-xs text-amber-700 mt-3 font-medium">
              TripMate does not invent or fabricate live market quotes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const {
    estimatedBudget,
    estimatedRange,
    breakdown,
    currency,
    duration,
    travelers,
    totalTravelerDays,
    methodology,
  } = estimate;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">Estimated Trip Budget</h3>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-sky-50 text-sky-700 border border-sky-200 uppercase">
              {estimate.classification}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculated for {travelers} traveler{travelers > 1 ? 's' : ''} over {duration} days ({totalTravelerDays} traveler-days)
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500 font-medium">Standard / Moderate Baseline</p>
          <p className="text-2xl font-extrabold text-sky-600">
            ₹{estimatedBudget?.toLocaleString('en-IN')} <span className="text-sm font-normal text-slate-500">{currency}</span>
          </p>
        </div>
      </div>

      {/* Range Bar */}
      {estimatedRange && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 mb-6">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 font-medium">
            <span>Budget Tier: ₹{estimatedRange.minimum?.toLocaleString('en-IN')}</span>
            <span>Comfort / Luxury Tier: ₹{estimatedRange.maximum?.toLocaleString('en-IN')}</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div className="bg-gradient-to-r from-sky-500 to-teal-500 h-2.5 rounded-full w-1/2 mx-auto"></div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-center">
            Estimated planning range based on traveler spending tier (budget vs luxury).
          </p>
        </div>
      )}

      {/* Category Breakdown Cards */}
      {breakdown && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
              <Home className="w-3.5 h-3.5 text-sky-500" />
              <span>Stay</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              ₹{breakdown.accommodation?.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
              <Utensils className="w-3.5 h-3.5 text-emerald-500" />
              <span>Food</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              ₹{breakdown.food?.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
              <Car className="w-3.5 h-3.5 text-amber-500" />
              <span>Transport</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              ₹{breakdown.transport?.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
              <Ticket className="w-3.5 h-3.5 text-purple-500" />
              <span>Activities</span>
            </div>
            <p className="text-sm font-bold text-slate-800">
              ₹{breakdown.activities?.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}

      {/* Methodology Disclaimer */}
      {methodology && (
        <div className="p-4 rounded-xl bg-sky-50/50 border border-sky-100 text-xs text-slate-600 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-800 mb-0.5">Planning Methodology</p>
            <p className="text-slate-600 leading-relaxed">{methodology.disclaimer}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetSummary;
