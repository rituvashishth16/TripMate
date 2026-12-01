import React from 'react';
import { Edit2, Trash2, Tag, Calendar, DollarSign } from 'lucide-react';
import EmptyState from './EmptyState';

const categoryLabels = {
  transport: 'Transport',
  accommodation: 'Accommodation',
  food: 'Food & Dining',
  activities: 'Activities',
  shopping: 'Shopping',
  other: 'Other',
};

const categoryBadgeColors = {
  transport: 'bg-amber-50 text-amber-700 border-amber-200',
  accommodation: 'bg-sky-50 text-sky-700 border-sky-200',
  food: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  activities: 'bg-purple-50 text-purple-700 border-purple-200',
  shopping: 'bg-pink-50 text-pink-700 border-pink-200',
  other: 'bg-slate-100 text-slate-700 border-slate-200',
};

const currencySymbols = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const ExpenseList = ({ expenses = [], onEdit, onDelete }) => {
  const formatDate = (dateInput) => {
    if (!dateInput) return '';
    return new Date(dateInput).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!expenses || expenses.length === 0) {
    return (
      <EmptyState
        icon={DollarSign}
        title="No expenses recorded yet"
        description="Add your first actual expense using the form above to track your spending against the trip budget."
      />
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-6 py-3.5 text-left">
                Date
              </th>
              <th scope="col" className="px-6 py-3.5 text-left">
                Category
              </th>
              <th scope="col" className="px-6 py-3.5 text-left">
                Description
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Amount
              </th>
              <th scope="col" className="px-6 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((exp) => {
              const symbol = currencySymbols[exp.currency] || exp.currency;
              const badgeStyle = categoryBadgeColors[exp.category] || categoryBadgeColors.other;

              return (
                <tr key={exp._id} className="hover:bg-slate-50/60 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(exp.expenseDate)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${badgeStyle}`}
                    >
                      {categoryLabels[exp.category] || exp.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-900 font-medium max-w-xs truncate" title={exp.description}>
                    {exp.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-slate-900">
                    {symbol}{Number(exp.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(exp)}
                        className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                        title="Edit expense"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(exp._id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer"
                        title="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpenseList;
