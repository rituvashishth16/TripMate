import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Compass, Calendar, Wallet, MapPin } from 'lucide-react';
import { getTrips, deleteTrip } from '../services/tripService';
import TripCard from '../components/TripCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTrips();
      if (data && Array.isArray(data.trips)) {
        setTrips(data.trips);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load trips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDeleteTrip = async (id) => {
    try {
      await deleteTrip(id);
      setTrips((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trip.');
    }
  };

  // Compute real dynamic statistics (no hardcoded metrics)
  const totalTrips = trips.length;
  const ongoingTrips = trips.filter((t) => t.status === 'ongoing').length;
  const plannedTrips = trips.filter((t) => t.status === 'planned').length;
  const totalBudget = trips.reduce((acc, t) => acc + (t.budget || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Travel Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your travel plans, explore real destinations, and track expenses
          </p>
        </div>

        <Link
          to="/trips/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-sm transition self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Trip</span>
        </Link>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchTrips} />}

      {/* Dynamic Summary Cards (Only shown if trips exist or not loading) */}
      {!loading && !error && trips.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-1">
              <Compass className="w-4 h-4 text-sky-600" />
              <span>Total Trips</span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{totalTrips}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-1">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Planned Trips</span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{plannedTrips}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-1">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>Ongoing Trips</span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{ongoingTrips}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold mb-1">
              <Wallet className="w-4 h-4 text-purple-600" />
              <span>Total Budget (All)</span>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              ₹{totalBudget.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Trips Content */}
      {loading ? (
        <LoadingSpinner message="Loading your trips from TripMate..." size="lg" />
      ) : trips.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No trips created yet"
          description="Ready for your next journey? Create your first trip with real destination geocoding, daily itineraries, and expense management."
          actionText="Create Your First Trip"
          actionLink="/trips/new"
        />
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Your Trips ({trips.length})</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <TripCard key={trip._id} trip={trip} onDelete={handleDeleteTrip} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
