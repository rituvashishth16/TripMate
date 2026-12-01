import React from 'react';
import { CloudSun, Droplets, Wind, Thermometer } from 'lucide-react';

const WeatherCard = ({ dayForecast }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {formatDate(dayForecast.date)}
          </span>
          <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
            <CloudSun className="w-5 h-5" />
          </div>
        </div>

        <h4 className="text-base font-bold text-slate-900 mb-1">
          {dayForecast.description || 'Forecast available'}
        </h4>

        {dayForecast.weatherCode !== null && (
          <span className="text-[11px] text-slate-400">
            WMO Code {dayForecast.weatherCode}
          </span>
        )}

        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-500">
              <Thermometer className="w-3.5 h-3.5 text-red-400" />
              <span>Max / Min</span>
            </div>
            <span className="font-semibold text-slate-800">
              {dayForecast.temperatureMax !== null ? `${dayForecast.temperatureMax}°C` : '–'} /{' '}
              {dayForecast.temperatureMin !== null ? `${dayForecast.temperatureMin}°C` : '–'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-500">
              <Droplets className="w-3.5 h-3.5 text-blue-400" />
              <span>Precipitation</span>
            </div>
            <span className="font-medium text-slate-700">
              {dayForecast.precipitationSum !== null ? `${dayForecast.precipitationSum} mm` : '0 mm'}
            </span>
          </div>

          {dayForecast.windSpeedMax !== null && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Wind className="w-3.5 h-3.5 text-teal-400" />
                <span>Max Wind</span>
              </div>
              <span className="font-medium text-slate-700">
                {dayForecast.windSpeedMax} km/h
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 text-right">
        Open-Meteo.com
      </div>
    </div>
  );
};

export default WeatherCard;
