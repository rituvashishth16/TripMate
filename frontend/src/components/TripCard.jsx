import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, Wallet, Clock, Trash2, Edit3, ArrowRight } from 'lucide-react';

const TripCard = ({ trip, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const statusStyles = {
    planned: 'bg-blue-50 text-blue-700 border-blue-200',
    ongoing: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const currencySymbols = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onDelete(trip._id);
    } catch (err) {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  const symbol = currencySymbols[trip.currency] || trip.currency;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <MapPin className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-bold text-slate-900 line-clamp-1" title={trip.destination}>
              {trip.destination}
            </h3>
          </div>
          <span
            className={`px-2.5 py-1 text-xs font-semibold rounded-full border capitalize ${
              statusStyles[trip.status] || statusStyles.planned
            }`}
          >
            {trip.status}
          </span>
        </div>

        <div className="space-y-2 mt-4 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{trip.duration} days</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{trip.travelers} {trip.travelers === 1 ? 'traveler' : 'travelers'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Wallet className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {trip.budget > 0 ? `${symbol}${trip.budget.toLocaleString()}` : 'No budget set'}
              </span>
            </div>
          </div>

          {trip.notes && (
            <p className="text-xs text-slate-500 line-clamp-2 pt-2 border-t border-slate-100 italic">
              "{trip.notes}"
            </p>
          )}
        </div>
      </div>

      <div className="bg-slate-50/80 px-6 py-3 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link
            to={`/trips/${trip._id}/edit`}
            className="p-2 text-slate-500 hover:text-sky-600 rounded-lg hover:bg-white transition"
            title="Edit Trip"
          >
            <Edit3 className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setShowConfirm(true)}
            className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-white transition cursor-pointer"
            title="Delete Trip"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <Link
          to={`/trips/${trip._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-700 transition"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100">
            <h4 className="text-base font-bold text-slate-900">Delete Trip?</h4>
            <p className="text-xs text-slate-600 mt-2">
              Are you sure you want to delete the trip to <span className="font-semibold">{trip.destination}</span>? This will permanently remove its associated itinerary and expenses.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={isDeleting}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-sm transition"
              >
                {isDeleting ? 'Deleting...' : 'Delete Trip'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripCard;
