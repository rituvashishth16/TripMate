import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Wallet,
  MapPin,
  CloudSun,
  ListOrdered,
  DollarSign,
  Calculator,
  Edit3,
  Trash2,
  Sparkles,
  RefreshCw,
  Plus,
  Compass,
} from 'lucide-react';

import { getTripById, deleteTrip } from '../services/tripService';
import { searchDestinations, getNearbyPlaces } from '../services/destinationService';
import { getWeather } from '../services/weatherService';
import { getItinerary, generateItinerary, deleteItinerary } from '../services/itineraryService';
import { getBudgetEstimate } from '../services/budgetService';
import {
  getExpenses,
  getExpenseSummary,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../services/expenseService';

import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import PlaceCard from '../components/PlaceCard';
import WeatherCard from '../components/WeatherCard';
import ItineraryDay from '../components/ItineraryDay';
import BudgetSummary from '../components/BudgetSummary';
import ExpenseSummary from '../components/ExpenseSummary';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';

const TripDetails = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();

  // Active Tab
  const [activeTab, setActiveTab] = useState('overview');

  // Trip Data
  const [trip, setTrip] = useState(null);
  const [loadingTrip, setLoadingTrip] = useState(true);
  const [tripError, setTripError] = useState('');

  // Destination & Places
  const [coords, setCoords] = useState(null);
  const [places, setPlaces] = useState([]);
  const [placesMeta, setPlacesMeta] = useState({ cached: false, stale: false });
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [placesError, setPlacesError] = useState('');

  // Weather
  const [weatherData, setWeatherData] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  // Itinerary
  const [itinerary, setItinerary] = useState(null);
  const [loadingItinerary, setLoadingItinerary] = useState(false);
  const [generatingItinerary, setGeneratingItinerary] = useState(false);
  const [itineraryError, setItineraryError] = useState('');

  // Budget Estimate
  const [budgetEstimate, setBudgetEstimate] = useState(null);
  const [loadingBudget, setLoadingBudget] = useState(false);
  const [budgetError, setBudgetError] = useState('');

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [expenseSummary, setExpenseSummary] = useState(null);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [expenseError, setExpenseError] = useState('');
  const [editingExpense, setEditingExpense] = useState(null);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [submittingExpense, setSubmittingExpense] = useState(false);

  // Initial Load: Fetch Trip Details
  useEffect(() => {
    const fetchTrip = async () => {
      try {
        setLoadingTrip(true);
        setTripError('');
        const data = await getTripById(tripId);
        if (data && data.trip) {
          setTrip(data.trip);
        } else {
          setTripError('Trip not found.');
        }
      } catch (err) {
        setTripError(err.response?.data?.message || err.message || 'Failed to load trip details.');
      } finally {
        setLoadingTrip(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  // Tab Loaders
  useEffect(() => {
    if (!trip) return;

    // Load Places & Geocoding if tab is 'places' or 'weather'
    if ((activeTab === 'places' || activeTab === 'weather') && !coords && !loadingPlaces) {
      loadGeocodingAndPlaces();
    }

    // Load Itinerary if tab is 'itinerary'
    if (activeTab === 'itinerary' && !itinerary && !loadingItinerary) {
      loadItinerary();
    }

    // Load Budget Estimate if tab is 'budget'
    if (activeTab === 'budget' && !budgetEstimate && !loadingBudget) {
      loadBudgetEstimate();
    }

    // Load Expenses if tab is 'expenses'
    if (activeTab === 'expenses' && !loadingExpenses) {
      loadExpensesAndSummary();
    }
  }, [activeTab, trip]);

  // Load Geocoding & Real Nearby POIs
  const loadGeocodingAndPlaces = async () => {
    if (loadingPlaces) return;

    try {
      setLoadingPlaces(true);
      setPlacesError('');

      // 1. Geocode Destination (reuse resolved coords if already present)
      let targetLat = coords?.lat;
      let targetLon = coords?.lon;

      if (targetLat === undefined || targetLon === undefined) {
        const destResults = await searchDestinations(trip.destination);
        if (destResults && destResults.results && destResults.results.length > 0) {
          const dest = destResults.results[0];
          targetLat = dest.latitude;
          targetLon = dest.longitude;
          setCoords({ lat: dest.latitude, lon: dest.longitude, displayName: dest.displayName });
        } else {
          setPlacesError(`Could not resolve coordinates for destination: "${trip.destination}".`);
          return;
        }
      }

      // 2. Trigger Weather Fetch in parallel if on Weather tab or not yet loaded
      if ((activeTab === 'weather' || !weatherData) && !loadingWeather) {
        loadWeather(targetLat, targetLon);
      }

      // 3. Fetch Real POIs (5km radius)
      const placesRes = await getNearbyPlaces(targetLat, targetLon, 5000);
      if (placesRes && Array.isArray(placesRes.places)) {
        setPlaces(placesRes.places);
        setPlacesMeta({
          cached: Boolean(placesRes.cached),
          stale: Boolean(placesRes.stale),
        });
      }
    } catch (err) {
      if (err.code === 'ECONNABORTED' || err.response?.status === 504) {
        setPlacesError(
          err.response?.data?.message ||
            'External points of interest service timed out. Please retry in a moment.'
        );
      } else {
        setPlacesError(
          err.response?.data?.message ||
            err.message ||
            'External points of interest service is currently unavailable.'
        );
      }
    } finally {
      setLoadingPlaces(false);
    }
  };

  // Load Real Open-Meteo Weather
  const loadWeather = async (lat, lon) => {
    try {
      setLoadingWeather(true);
      setWeatherError('');
      const startDateStr = trip.startDate
        ? (typeof trip.startDate === 'string' ? trip.startDate.split('T')[0] : new Date(trip.startDate).toISOString().split('T')[0])
        : '';
      const endDateStr = trip.endDate
        ? (typeof trip.endDate === 'string' ? trip.endDate.split('T')[0] : new Date(trip.endDate).toISOString().split('T')[0])
        : '';

      const data = await getWeather({
        lat,
        lon,
        startDate: startDateStr,
        endDate: endDateStr,
      });

      if (data && Array.isArray(data.daily)) {
        setWeatherData(data);
      }
    } catch (err) {
      setWeatherError(
        err.response?.data?.message ||
          'Weather forecast is unavailable for the selected dates (historical or far-future dates are outside the forecast window).'
      );
    } finally {
      setLoadingWeather(false);
    }
  };

  // Load Itinerary
  const loadItinerary = async () => {
    try {
      setLoadingItinerary(true);
      setItineraryError('');
      const data = await getItinerary(tripId);
      if (data && data.itinerary) {
        setItinerary(data.itinerary);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setItineraryError(err.response?.data?.message || 'Failed to load itinerary.');
      }
    } finally {
      setLoadingItinerary(false);
    }
  };

  // Generate or Regenerate Itinerary (guarded against duplicate concurrent calls)
  const handleGenerateItinerary = async () => {
    if (generatingItinerary || loadingItinerary) return;

    try {
      setGeneratingItinerary(true);
      setItineraryError('');
      const data = await generateItinerary(tripId);
      if (data && data.itinerary) {
        setItinerary(data.itinerary);
      } else {
        setItineraryError('Unexpected response received while generating itinerary.');
      }
    } catch (err) {
      if (err.code === 'ECONNABORTED' || err.response?.status === 504) {
        setItineraryError(
          err.response?.data?.message ||
            'Itinerary generation timed out waiting for external attraction data. Any previously saved itinerary was preserved. Please retry.'
        );
      } else {
        setItineraryError(
          err.response?.data?.message || err.message || 'Failed to generate itinerary. Please try again.'
        );
      }
    } finally {
      setGeneratingItinerary(false);
    }
  };

  // Delete Itinerary
  const handleDeleteItinerary = async () => {
    if (!window.confirm('Are you sure you want to delete this itinerary?')) return;
    try {
      await deleteItinerary(tripId);
      setItinerary(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete itinerary.');
    }
  };

  // Load Budget Estimate
  const loadBudgetEstimate = async () => {
    try {
      setLoadingBudget(true);
      setBudgetError('');
      const data = await getBudgetEstimate(tripId);
      if (data && data.estimate) {
        setBudgetEstimate(data.estimate);
      }
    } catch (err) {
      setBudgetError(err.response?.data?.message || 'Failed to calculate budget estimate.');
    } finally {
      setLoadingBudget(false);
    }
  };

  // Load Expenses & Summary
  const loadExpensesAndSummary = async () => {
    try {
      setLoadingExpenses(true);
      setExpenseError('');
      const [expData, sumData] = await Promise.all([
        getExpenses(tripId),
        getExpenseSummary(tripId),
      ]);
      if (expData && Array.isArray(expData.expenses)) {
        setExpenses(expData.expenses);
      }
      if (sumData && sumData.summary) {
        setExpenseSummary(sumData.summary);
      }
    } catch (err) {
      setExpenseError(err.response?.data?.message || 'Failed to load expenses.');
    } finally {
      setLoadingExpenses(false);
    }
  };

  // Save Expense (Create or Update)
  const handleSaveExpense = async (payload) => {
    try {
      setSubmittingExpense(true);
      if (editingExpense) {
        await updateExpense(tripId, editingExpense._id, payload);
      } else {
        await createExpense(tripId, payload);
      }
      setShowExpenseForm(false);
      setEditingExpense(null);
      await loadExpensesAndSummary();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save expense.');
    } finally {
      setSubmittingExpense(false);
    }
  };

  // Delete Expense
  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      await deleteExpense(tripId, expenseId);
      await loadExpensesAndSummary();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete expense.');
    }
  };

  // Delete Entire Trip
  const handleDeleteTrip = async () => {
    if (!window.confirm(`Permanently delete the trip to ${trip.destination}? All associated itineraries and expenses will be removed.`))
      return;
    try {
      await deleteTrip(tripId);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trip.');
    }
  };

  if (loadingTrip) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading trip details from TripMate..." size="lg" />
      </div>
    );
  }

  if (tripError || !trip) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <ErrorMessage message={tripError || 'Trip not found.'} />
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold mt-4"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </Link>
      </div>
    );
  }

  const currencySymbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
  const symbol = currencySymbols[trip.currency] || trip.currency;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to={`/trips/${tripId}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Trip</span>
          </Link>
          <button
            onClick={handleDeleteTrip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-red-50 text-red-700 hover:bg-red-100 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Trip</span>
          </button>
        </div>
      </div>

      {/* Hero Trip Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
                <MapPin className="w-6 h-6" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {trip.destination}
              </h1>
              <span className="ml-2 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200 capitalize">
                {trip.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-slate-600 mt-3">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{trip.duration} days</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                <span>{trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 min-w-[200px] text-right">
            <p className="text-xs text-slate-500 font-semibold uppercase">Trip Budget</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">
              {trip.budget > 0 ? `${symbol}${trip.budget.toLocaleString()}` : 'No Budget Set'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Currency: {trip.currency}</p>
          </div>
        </div>

        {trip.notes && (
          <div className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-600 italic">
            <span className="font-semibold text-slate-700 not-italic">Notes: </span>
            "{trip.notes}"
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 mb-8 overflow-x-auto">
        <nav className="flex space-x-6">
          {[
            { id: 'overview', label: 'Overview', icon: MapPin },
            { id: 'places', label: 'Places & POIs', icon: Compass },
            { id: 'weather', label: 'Weather Forecast', icon: CloudSun },
            { id: 'itinerary', label: 'Automatic Itinerary', icon: ListOrdered },
            { id: 'budget', label: 'Budget Estimate', icon: Calculator },
            { id: 'expenses', label: 'Expense Tracking', icon: DollarSign },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-1 border-b-2 font-semibold text-sm whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'border-sky-600 text-sky-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Trip Summary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Destination</p>
                <p className="text-base font-bold text-slate-800 mt-1">{trip.destination}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Duration & Dates</p>
                <p className="text-base font-bold text-slate-800 mt-1">
                  {trip.duration} days ({formatDate(trip.startDate)} - {formatDate(trip.endDate)})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Travelers & Budget</p>
                <p className="text-base font-bold text-slate-800 mt-1">
                  {trip.travelers} traveler(s) • {trip.budget > 0 ? `${symbol}${trip.budget.toLocaleString()}` : 'No budget set'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => setActiveTab('places')}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 font-bold text-slate-900 group-hover:text-sky-600 transition">
                <Compass className="w-5 h-5 text-sky-600" />
                <span>Explore Nearby Places</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Discover genuine attractions, viewpoints, and cultural sites from OpenStreetMap.
              </p>
            </button>

            <button
              onClick={() => setActiveTab('itinerary')}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 font-bold text-slate-900 group-hover:text-sky-600 transition">
                <ListOrdered className="w-5 h-5 text-sky-600" />
                <span>Generate Smart Itinerary</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Deterministic daily scheduling combining real POIs and weather conditions.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Places & POIs */}
      {activeTab === 'places' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Real Nearby Points of Interest</h2>
              <p className="text-xs text-slate-500">
                Retrieved directly from OpenStreetMap Overpass API around {trip.destination}
              </p>
            </div>
            <button
              onClick={loadGeocodingAndPlaces}
              disabled={loadingPlaces}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPlaces ? 'animate-spin' : ''}`} />
              <span>{loadingPlaces ? 'Loading POIs...' : 'Refresh POIs'}</span>
            </button>
          </div>

          {placesError && <ErrorMessage message={placesError} onRetry={loadGeocodingAndPlaces} />}

          {coords && (
            <div className="mb-6 p-4 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center justify-between text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-600" />
                <span className="font-semibold">{coords.displayName}</span>
              </div>
              <span className="text-slate-500">
                Coords: {Number(coords.lat || 0).toFixed(4)}, {Number(coords.lon || 0).toFixed(4)}
              </span>
            </div>
          )}

          {loadingPlaces ? (
            <LoadingSpinner message="Searching OpenStreetMap for genuine points of interest..." size="lg" />
          ) : placesError && places.length === 0 ? null : places.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No points of interest returned"
              description="No attractions or viewpoints were returned within the 5 km search radius of these destination coordinates."
            />
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="text-xs text-slate-500 font-semibold">
                  Found {places.length} genuine places (Data © OpenStreetMap contributors)
                </p>
                {placesMeta.cached && (
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${
                      placesMeta.stale
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-sky-50 text-sky-700 border-sky-200'
                    }`}
                  >
                    {placesMeta.stale
                      ? 'Cached attractions shown (live Overpass temporarily unavailable)'
                      : 'Cached attractions'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {places.map((place) => (
                  <PlaceCard key={place.id || place.osmId} place={place} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Weather Forecast */}
      {activeTab === 'weather' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Real Weather Forecast</h2>
              <p className="text-xs text-slate-500">
                Official forecast from Open-Meteo for {trip.destination} ({formatDate(trip.startDate)} to {formatDate(trip.endDate)})
              </p>
            </div>
            {coords && (
              <button
                onClick={() => loadWeather(coords.lat, coords.lon)}
                disabled={loadingWeather}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:bg-slate-50 transition cursor-pointer self-start sm:self-auto"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingWeather ? 'animate-spin' : ''}`} />
                <span>Refresh Weather</span>
              </button>
            )}
          </div>

          {weatherError && <ErrorMessage message={weatherError} />}

          {loadingWeather ? (
            <LoadingSpinner message="Fetching live forecast from Open-Meteo..." size="lg" />
          ) : !weatherData || !weatherData.daily || weatherData.daily.length === 0 ? (
            <EmptyState
              icon={CloudSun}
              title="Weather forecast unavailable"
              description={
                weatherError ||
                'No weather data available. Open-Meteo forecasts cover dates within active atmospheric model ranges. TripMate never fabricates mock weather.'
              }
            />
          ) : (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {weatherData.daily.map((day) => (
                  <WeatherCard key={day.date} dayForecast={day} />
                ))}
              </div>
              <p className="text-[11px] text-slate-400 mt-4 text-right">
                Weather data by Open-Meteo.com
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Itinerary */}
      {activeTab === 'itinerary' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Automatic Itinerary</h2>
              <p className="text-xs text-slate-500">
                Deterministic daily schedule matching your {trip.duration}-day trip
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateItinerary}
                disabled={generatingItinerary || loadingItinerary}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                <Sparkles className={`w-4 h-4 ${generatingItinerary ? 'animate-spin' : ''}`} />
                <span>
                  {generatingItinerary
                    ? 'Generating...'
                    : itinerary
                    ? 'Regenerate Itinerary'
                    : 'Generate Itinerary'}
                </span>
              </button>

              {itinerary && (
                <button
                  onClick={handleDeleteItinerary}
                  disabled={generatingItinerary}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title="Delete Itinerary"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {itineraryError && (
            <ErrorMessage
              message={itineraryError}
              onRetry={!generatingItinerary ? handleGenerateItinerary : null}
            />
          )}

          {loadingItinerary ? (
            <LoadingSpinner message="Checking for existing itinerary..." size="lg" />
          ) : generatingItinerary && !itinerary ? (
            <LoadingSpinner
              message="Generating your itinerary using real attractions and weather forecasts..."
              size="lg"
            />
          ) : !itinerary ? (
            <EmptyState
              icon={ListOrdered}
              title="No itinerary generated yet"
              description="Click 'Generate Itinerary' to automatically build a daily plan using genuine local attractions and real weather forecasts."
              actionText="Generate Itinerary Now"
              onAction={handleGenerateItinerary}
            />
          ) : (
            <div>
              {generatingItinerary && (
                <div className="mb-6 rounded-2xl bg-sky-50 border border-sky-200 p-4">
                  <LoadingSpinner
                    message="Regenerating your itinerary with real attractions and weather forecasts..."
                    size="sm"
                  />
                </div>
              )}

              {itinerary.days?.length > 0 && itinerary.days.every((d) => !d.weatherContext) && (
                <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
                  Live weather forecast was unavailable for these trip dates; itinerary was generated using genuine attractions without weather-based adjustments.
                </div>
              )}

              {itinerary.days?.length > 0 &&
                itinerary.days.reduce((sum, d) => sum + (d.items?.length || 0), 0) < itinerary.days.length && (
                  <div className="mb-4 rounded-xl bg-slate-100 border border-slate-200 px-4 py-3 text-xs text-slate-700">
                    Limited genuine attractions were available in OpenStreetMap for this destination, so some days remain open for free exploration without fabricated activities.
                  </div>
                )}

              {itinerary.days.map((day) => (
                <ItineraryDay key={day.dayNumber} day={day} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Budget Estimate */}
      {activeTab === 'budget' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Budget Estimation</h2>
              <p className="text-xs text-slate-500">
                Transparent heuristic planning estimates based on documented per-diem assumptions
              </p>
            </div>
          </div>

          {budgetError && <ErrorMessage message={budgetError} onRetry={loadBudgetEstimate} />}

          {loadingBudget ? (
            <LoadingSpinner message="Calculating heuristic budget estimate..." size="lg" />
          ) : (
            <BudgetSummary estimate={budgetEstimate} />
          )}
        </div>
      )}

      {/* Tab 6: Expenses */}
      {activeTab === 'expenses' && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Actual Expense Tracking</h2>
              <p className="text-xs text-slate-500">
                Record real expenses and compare actual spending against your {symbol}{trip.budget} budget
              </p>
            </div>

            {!showExpenseForm && (
              <button
                onClick={() => {
                  setEditingExpense(null);
                  setShowExpenseForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
            )}
          </div>

          {expenseError && <ErrorMessage message={expenseError} onRetry={loadExpensesAndSummary} />}

          {/* Budget vs Actual Summary Card */}
          <ExpenseSummary summary={expenseSummary} />

          {/* Expense Form Modal / Inline */}
          {showExpenseForm && (
            <ExpenseForm
              initialData={editingExpense || {}}
              tripCurrency={trip.currency}
              onSubmit={handleSaveExpense}
              onCancel={() => {
                setShowExpenseForm(false);
                setEditingExpense(null);
              }}
              isSubmitting={submittingExpense}
              submitText={editingExpense ? 'Update Expense' : 'Record Expense'}
            />
          )}

          {/* Real Expenses List */}
          {loadingExpenses ? (
            <LoadingSpinner message="Loading recorded expenses..." size="lg" />
          ) : (
            <ExpenseList
              expenses={expenses}
              onEdit={(exp) => {
                setEditingExpense(exp);
                setShowExpenseForm(true);
              }}
              onDelete={handleDeleteExpense}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default TripDetails;
