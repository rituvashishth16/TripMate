import React from 'react';
import { Wallet, TrendingUp, AlertCircle, PieChart, ShieldAlert } from 'lucide-react';

const categoryLabels = {
  transport: 'Transport',
  accommodation: 'Accommodation',
  food: 'Food & Dining',
  activities: 'Activities',
  shopping: 'Shopping',
  other: 'Other',
};

const currencySymbols = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const ExpenseSummary = ({ summary }) => {
  if (!summary) return null;

  const {
    currency,
    budget,
    totalSpent,
    remaining,
    categoryTotals,
    expenseCount,
    hasCrossCurrencyExpenses,
    unconvertedExpenses,
  } = summary;

  const symbol = currencySymbols[currency] || currency;

  // Calculate percentage of budget spent
  const percentageSpent = budget && budget > 0 ? Math.min(Math.round((totalSpent / budget) * 100), 100) : null;
  const isOverBudget = remaining !== null && remaining < 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Spending Overview & Budget vs Actual</h3>
          <p className="text-xs text-slate-500">
            Based on {expenseCount} recorded actual expense{expenseCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Allocated Budget */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <Wallet className="w-4 h-4 text-sky-500" />
            <span>Trip Budget</span>
          </div>
          <p className="text-xl font-extrabold text-slate-900">
            {budget && budget > 0 ? `${symbol}${budget.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : 'No budget configured'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Set during trip creation/editing</p>
        </div>

        {/* Total Actual Spent */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Total Actual Spent</span>
          </div>
          <p className="text-xl font-extrabold text-slate-900">
            {symbol}{Number(totalSpent || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          {percentageSpent !== null && (
            <p className="text-[11px] text-slate-500 mt-1">{percentageSpent}% of budget used</p>
          )}
        </div>

        {/* Remaining Budget */}
        <div
          className={`p-4 rounded-xl border ${
            isOverBudget
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-slate-50 border-slate-100 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1">
            <AlertCircle className={`w-4 h-4 ${isOverBudget ? 'text-red-500' : 'text-sky-500'}`} />
            <span>Remaining Budget</span>
          </div>
          <p className={`text-xl font-extrabold ${isOverBudget ? 'text-red-700' : 'text-slate-900'}`}>
            {remaining !== null && remaining !== undefined
              ? `${symbol}${Number(remaining || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
              : 'N/A (No budget set)'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {isOverBudget ? 'Warning: Expenses exceed budget' : 'Remaining available funds'}
          </p>
        </div>
      </div>

      {/* Category-wise Breakdown */}
      {categoryTotals && (
        <div className="pt-2 border-t border-slate-100 mb-4">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Category Breakdown ({currency})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(categoryTotals).map(([cat, amt]) => (
              <div key={cat} className="p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                <p className="text-[11px] font-medium text-slate-500 capitalize">
                  {categoryLabels[cat] || cat}
                </p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">
                  {symbol}{Number(amt || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Currency Safety Notice if cross-currency expenses exist */}
      {hasCrossCurrencyExpenses && unconvertedExpenses && (
        <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-950 mb-0.5">Cross-Currency Notice</p>
            <p className="text-amber-800 leading-relaxed">
              {unconvertedExpenses.note ||
                'Expenses recorded in currencies other than the Trip primary currency are tracked separately to avoid inaccurate summation without real-time exchange rates.'}
            </p>
            <p className="text-[11px] text-amber-700 mt-1">
              {unconvertedExpenses.count} item(s) recorded in different currency.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseSummary;
