import React from 'react';
import { Calendar, Clock, MapPin, CloudSun, Compass } from 'lucide-react';

const ItineraryDay = ({ day }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs mb-6">
      {/* Day Header */}
      <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-sky-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
            {day.dayNumber}
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Day {day.dayNumber}
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatDate(day.date)}</span>
            </p>
          </div>
        </div>

        {/* Daily Weather Context if available */}
        {day.weatherContext && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 shadow-2xs">
            <CloudSun className="w-4 h-4 text-sky-600" />
            <span className="font-semibold">{day.weatherContext.description}</span>
            {day.weatherContext.temperatureMax !== null && (
              <span className="text-slate-400">
                ({day.weatherContext.temperatureMax}°C / {day.weatherContext.temperatureMin}°C)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Scheduled Items List */}
      <div className="p-6">
        {day.items && day.items.length > 0 ? (
          <div className="space-y-4">
            {day.items.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl bg-slate-50/50 border border-slate-200/80 hover:bg-slate-50 transition"
              >
                {/* Time slot indicator */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-100/70 text-sky-800 text-xs font-semibold flex-shrink-0">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  <span>
                    {item.suggestedStartTime} – {item.suggestedEndTime}
                  </span>
                </div>

                {/* Place details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1" title={item.placeName}>
                      {item.placeName}
                    </h4>
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-white text-slate-600 border border-slate-200 capitalize">
                      {item.category ? item.category.replace('.', ': ') : 'Attraction'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {item.latitude?.toFixed(4)}, {item.longitude?.toFixed(4)}
                      </span>
                    </div>
                    {item.osmId && (
                      <span className="text-[11px] text-slate-400">OSM #{item.osmId}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <p className="text-[11px] text-slate-400 pt-2 italic text-right">
              * Suggested times are heuristic planning slots and not official opening hours.
            </p>
          </div>
        ) : (
          <div className="py-6 text-center text-slate-400 text-xs italic">
            No specific attractions scheduled for this day. Free exploration day.
          </div>
        )}
      </div>
    </div>
  );
};

export default ItineraryDay;
