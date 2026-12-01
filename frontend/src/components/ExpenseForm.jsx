import React, { useState } from 'react';
import ErrorMessage from './ErrorMessage';

const ExpenseForm = ({
  initialData = {},
  tripCurrency = 'INR',
  onSubmit,
  onCancel = null,
  isSubmitting = false,
  submitText = 'Add Expense',
}) => {
  const [formData, setFormData] = useState({
    category: initialData.category || 'food',
    amount: initialData.amount || '',
    currency: initialData.currency || tripCurrency,
    description: initialData.description || '',
    expenseDate: initialData.expenseDate
      ? initialData.expenseDate.split('T')[0]
      : new Date().toISOString().split('T')[0],
  });

  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    const amt = Number(formData.amount);
    if (isNaN(amt) || !isFinite(amt) || amt <= 0) {
      setValidationError('Amount must be a positive number greater than 0.');
      return;
    }

    if (!formData.description.trim()) {
      setValidationError('Description is required.');
      return;
    }

    if (formData.description.length > 250) {
      setValidationError('Description cannot exceed 250 characters.');
      return;
    }

    if (!formData.expenseDate) {
      setValidationError('Expense date is required.');
      return;
    }

    onSubmit({
      category: formData.category,
      amount: amt,
      currency: formData.currency,
      description: formData.description.trim(),
      expenseDate: formData.expenseDate,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-50 rounded-2xl p-6 border border-slate-200 mb-6">
      <h4 className="text-base font-bold text-slate-900 mb-4">
        {initialData._id ? 'Edit Expense' : 'Record New Expense'}
      </h4>

      {validationError && <ErrorMessage message={validationError} />}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-xs font-semibold text-slate-700 mb-1">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="transport">Transport</option>
            <option value="accommodation">Accommodation</option>
            <option value="food">Food & Dining</option>
            <option value="activities">Activities & Sightseeing</option>
            <option value="shopping">Shopping</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="amount" className="block text-xs font-semibold text-slate-700 mb-1">
            Amount
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="any"
            required
            placeholder="0.00"
            value={formData.amount}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Currency */}
        <div>
          <label htmlFor="currency" className="block text-xs font-semibold text-slate-700 mb-1">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        {/* Description */}
        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-xs font-semibold text-slate-700 mb-1">
            Description
          </label>
          <input
            id="description"
            name="description"
            type="text"
            required
            maxLength={250}
            placeholder="e.g. Taxi from station, Dinner at local cafe..."
            value={formData.description}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Expense Date */}
        <div>
          <label htmlFor="expenseDate" className="block text-xs font-semibold text-slate-700 mb-1">
            Date
          </label>
          <input
            id="expenseDate"
            name="expenseDate"
            type="date"
            required
            value={formData.expenseDate}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-slate-300 rounded-xl text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-2 text-xs font-semibold rounded-xl bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? 'Saving...' : submitText}
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;
