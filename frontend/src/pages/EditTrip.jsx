import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { getTripById, updateTrip } from '../services/tripService';
import TripForm from '../components/TripForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const EditTrip = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getTripById(tripId);
        if (data && data.trip) {
          setTrip(data.trip);
        } else {
          setError('Trip not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load trip.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  const handleUpdate = async (tripData) => {
    try {
      setIsSubmitting(true);
      setError('');
      await updateTrip(tripId, tripData);
      navigate(`/trips/${tripId}`);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Failed to update trip. Please verify inputs.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <LoadingSpinner message="Loading trip details..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Link
          to={`/trips/${tripId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Trip Details</span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Edit3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Trip</h1>
            <p className="text-xs text-slate-500">
              Update travel dates, budget, or notes for {trip?.destination}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        {error && <ErrorMessage message={error} />}

        {trip && (
          <TripForm
            initialData={trip}
            onSubmit={handleUpdate}
            isSubmitting={isSubmitting}
            submitText="Save Changes"
          />
        )}
      </div>
    </div>
  );
};

export default EditTrip;
