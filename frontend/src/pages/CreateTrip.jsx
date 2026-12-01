import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { createTrip } from '../services/tripService';
import TripForm from '../components/TripForm';
import ErrorMessage from '../components/ErrorMessage';

const CreateTrip = () => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (tripData) => {
    try {
      setIsSubmitting(true);
      setError('');
      const data = await createTrip(tripData);
      if (data && data.trip && data.trip._id) {
        navigate(`/trips/${data.trip._id}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Failed to create trip. Please verify all inputs.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create a New Trip</h1>
            <p className="text-xs text-slate-500">
              Plan your travel dates, allocate a budget, and discover genuine attractions
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        {error && <ErrorMessage message={error} />}

        <TripForm
          onSubmit={handleCreate}
          isSubmitting={isSubmitting}
          submitText="Create Trip"
        />
      </div>
    </div>
  );
};

export default CreateTrip;
