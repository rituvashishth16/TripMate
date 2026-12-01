import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchDestinations } from '../services/destinationService';

const DestinationSearch = ({ value, onChange, onSelectLocation = null }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Sync external value
  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search against real Phase 4 backend geocoding endpoint
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsLoading(true);
        const data = await searchDestinations(query.trim());
        if (data && Array.isArray(data.results)) {
          setSuggestions(data.results);
          setIsOpen(true);
        }
      } catch (err) {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [query]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
  };

  const handleSelect = (item) => {
    const selectedName = item.name || item.displayName.split(',')[0].trim();
    setQuery(selectedName);
    onChange(selectedName);
    if (onSelectLocation) {
      onSelectLocation({
        name: selectedName,
        displayName: item.displayName,
        latitude: item.latitude,
        longitude: item.longitude,
      });
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative rounded-xl shadow-sm">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder="Search real destinations (e.g. Rishikesh, Goa, Jaipur)..."
          className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm bg-white"
          required
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
            <Loader2 className="w-4 h-4 text-sky-600 animate-spin" />
          </div>
        )}
      </div>

      {/* Real OSM Nominatim Suggestions Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-30 mt-1.5 w-full bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 max-h-60 overflow-y-auto">
          {suggestions.map((item, idx) => (
            <button
              key={item.placeId || idx}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-start gap-2.5 transition text-xs sm:text-sm cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 truncate">
                  {item.name || item.displayName.split(',')[0]}
                </p>
                <p className="text-xs text-slate-500 truncate">{item.displayName}</p>
              </div>
            </button>
          ))}
          <div className="px-4 py-1.5 border-t border-slate-100 text-[10px] text-slate-400 text-right">
            Data © OpenStreetMap contributors
          </div>
        </div>
      )}
    </div>
  );
};

export default DestinationSearch;
