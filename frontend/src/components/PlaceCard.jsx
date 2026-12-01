import React from 'react';
import { MapPin, Globe, Compass } from 'lucide-react';

const PlaceCard = ({ place }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <h4 className="text-base font-bold text-slate-900 line-clamp-1" title={place.name}>
            {place.name}
          </h4>
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-slate-100 text-slate-700 capitalize border border-slate-200 flex-shrink-0">
            {place.category ? place.category.replace('.', ': ') : 'Place'}
          </span>
        </div>

        {place.address && (
          <p className="text-xs text-slate-500 flex items-start gap-1.5 mb-2 line-clamp-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
            <span>{place.address}</span>
          </p>
        )}

        <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
          <div className="flex items-center gap-1">
            <Compass className="w-3 h-3" />
            <span>
              {Number(place.latitude || 0).toFixed(4)}, {Number(place.longitude || 0).toFixed(4)}
            </span>
          </div>
          {place.osmId && (
            <span className="text-slate-300">OSM #{place.osmId}</span>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        {place.website ? (
          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-sky-600 hover:text-sky-700 transition"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Website</span>
          </a>
        ) : (
          <span className="text-slate-400 italic text-[11px]">Website not available</span>
        )}
        <span className="text-[10px] text-slate-400">OpenStreetMap</span>
      </div>
    </div>
  );
};

export default PlaceCard;
