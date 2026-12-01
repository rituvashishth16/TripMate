import React, { useState } from 'react';
import DestinationSearch from './DestinationSearch';
import ErrorMessage from './ErrorMessage';

const TripForm = ({ initialData = {}, onSubmit, isSubmitting = false, submitText = 'Save Trip' }) => {
  const [formData, setFormData] = useState({
    destination: initialData.destination || '',
    startDate: initialData.startDate
      ? (typeof initialData.startDate === 'string' ? initialData.startDate.split('T')[0] : new Date(initialData.startDate).toISOString().split('T')[0])
      : '',
    endDate: initialData.endDate
      ? (typeof initialData.endDate === 'string' ? initialData.endDate.split('T')[0] : new Date(initialData.endDate).toISOString().split('T')[0])
      : '',
    travelers: initialData.travelers || 1,
    currency: initialData.currency || 'INR',
    budget: initialData.budget !== undefined && initialData.budget !== null ? initialData.budget : '',
    status: initialData.status || 'planned',
    notes: initialData.notes || '',
  });

  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDestinationChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      destination: val,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.destination.trim()) {
      setValidationError('Destination is required.');
      return;
    }

    if (!formData.startDate) {
      setValidationError('Start date is required.');
      return;
    }

    if (!formData.endDate) {
      setValidationError('End date is required.');
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end < start) {
      setValidationError('End date cannot be earlier than start date.');
      return;
    }

    if (Number(formData.travelers) < 1) {
      setValidationError('Travelers must be at least 1.');
      return;
    }

    if (formData.budget !== '' && (isNaN(Number(formData.budget)) || Number(formData.budget) < 0)) {
      setValidationError('Budget must be a non-negative number.');
      return;
    }

    if (formData.notes && formData.notes.length > 500) {
      setValidationError('Notes cannot exceed 500 characters.');
      return;
    }

    const payload = {
      destination: formData.destination.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      travelers: Number(formData.travelers),
      currency: formData.currency,
      budget: formData.budget !== '' ? Number(formData.budget) : 0,
      status: formData.status,
      notes: formData.notes.trim(),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {validationError && <ErrorMessage message={validationError} />}

      {/* Destination Field */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          Destination <span className="text-red-500">*</span>
        </label>
        <DestinationSearch
          value={formData.destination}
          onChange={handleDestinationChange}
        />
        <p className="mt-1 text-xs text-slate-500">
          Search with real geocoding or enter a destination name directly.
        </p>
      </div>

      {/* Dates Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Start Date <span className="text-red-500">*</span>
          </label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            required
            value={formData.startDate}
            onChange={handleChange}
            className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          />
        </div>

        <div>
          <label htmlFor="endDate" className="block text-sm font-semibold text-slate-700 mb-1.5">
            End Date <span className="text-red-500">*</span>
          </label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            required
            value={formData.endDate}
            onChange={handleChange}
            className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          />
        </div>
      </div>

      {/* Travelers, Currency & Budget Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="travelers" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Travelers <span className="text-red-500">*</span>
          </label>
          <input
            id="travelers"
            name="travelers"
            type="number"
            min="1"
            step="1"
            required
            value={formData.travelers}
            onChange={handleChange}
            className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          />
        </div>

        <div>
          <label htmlFor="currency" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>

        <div>
          <label htmlFor="budget" className="block text-sm font-semibold text-slate-700 mb-1.5">
            Budget (Optional)
          </label>
          <input
            id="budget"
            name="budget"
            type="number"
            min="0"
            step="any"
            placeholder="0"
            value={formData.budget}
            onChange={handleChange}
            className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          />
        </div>
      </div>

      {/* Status */}
      <div>
        <label htmlFor="status" className="block text-sm font-semibold text-slate-700 mb-1.5">
          Trip Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="block w-full sm:w-1/2 px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
        >
          <option value="planned">Planned</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Notes */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label htmlFor="notes" className="block text-sm font-semibold text-slate-700">
            Trip Notes (Optional)
          </label>
          <span className="text-xs text-slate-400">
            {formData.notes.length} / 500
          </span>
        </div>
        <textarea
          id="notes"
          name="notes"
          rows="3"
          maxLength="500"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Add packing reminders, hotel details, or personal travel notes..."
          className="block w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm"
        />
      </div>

      <div className="pt-4 flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? 'Saving...' : submitText}
        </button>
      </div>
    </form>
  );
};

export default TripForm;
