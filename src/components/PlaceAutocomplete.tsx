import React, { useEffect, useRef, useState } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import type { GeoPlace } from '../data/places';

export interface PlaceSelection {
  placeName: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  coordinatesApproximate?: boolean;
}

interface PlaceAutocompleteProps {
  value: PlaceSelection;
  onChange: (next: PlaceSelection) => void;
  allowManualOverride?: boolean;
  label?: string;
}

export const PlaceAutocomplete: React.FC<PlaceAutocompleteProps> = ({
  value,
  onChange,
  allowManualOverride = true,
  label = 'Birth Place (City, State, Country)',
}) => {
  const [query, setQuery] = useState(value.placeName);
  const [suggestions, setSuggestions] = useState<GeoPlace[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    setQuery(value.placeName);
  }, [value.placeName]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const fetchSuggestions = async (term: string) => {
    const seq = ++reqSeqRef.current;
    setLoading(true);
    try {
      const res = await fetch(`/api/places/search?q=${encodeURIComponent(term)}&limit=35`);
      if (!res.ok) return;
      const data = await res.json();
      if (seq === reqSeqRef.current) {
        setSuggestions(Array.isArray(data.places) ? data.places : []);
      }
    } catch {
      // Offline fallback: keep existing list
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  };

  const handleInput = (nextText: string) => {
    setQuery(nextText);
    setOpen(true);
    fetchSuggestions(nextText);
  };

  const selectPlace = (p: GeoPlace) => {
    const full = `${p.city}, ${p.state}, ${p.country}`;
    setQuery(full);
    setOpen(false);
    onChange({
      placeName: full,
      city: p.city,
      state: p.state,
      country: p.country,
      latitude: p.latitude,
      longitude: p.longitude,
      timezone: p.timezone,
      coordinatesApproximate: value.coordinatesApproximate,
    });
  };

  return (
    <div ref={containerRef} className="relative space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54]">
        {label}
      </label>
      <div className="relative">
        <MapPin className="w-4 h-4 text-[#D35400] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => {
            setOpen(true);
            fetchSuggestions(query.split(',')[0] || '');
          }}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="Search any Indian city/town (Mumbai, Jaipur, Patna, Mohali...) or global city"
          className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg focus:outline-none focus:border-[#D35400]"
        />
      </div>

      {open && (suggestions.length > 0 || (query.trim().length >= 2 && !loading)) && (
        <div className="absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-y-auto bg-white border border-[#D4C3A8] rounded-lg shadow-lg">
          {suggestions.length > 0 ? (
            suggestions.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPlace(p)}
                className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-[#FFF9EF] border-b border-[#F2E6D0] last:border-none flex items-center justify-between gap-2"
              >
                <span>
                  <span className="font-semibold text-[#29231F]">{p.city}</span>
                  <span className="text-[#6B5E54]">, {p.state}, {p.country}</span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#8A7B6D] shrink-0">
                  {p.latitude.toFixed(2)}°, {p.longitude.toFixed(2)}° · {p.timezone}
                </span>
              </button>
            ))
          ) : (
            <div className="px-3.5 py-2.5 text-xs text-[#6B5E54]">
              No matching city found. Try another spelling or enter coordinates manually below.
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5E54]">
        <span className="font-mono tabular-nums">
          Lat {value.latitude.toFixed(4)}° · Lon {value.longitude.toFixed(4)}° · {value.timezone}
        </span>
        {allowManualOverride && (
          <button
            type="button"
            onClick={() => setManualOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[#641E16] hover:text-[#D35400] font-medium"
          >
            <span>Manual Coordinates / IANA Timezone</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${manualOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {allowManualOverride && manualOpen && (
        <div className="p-3 bg-[#FFFDF9] border border-[#E5D5B8] rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[#6B5E54] mb-1">Latitude (-90 to 90)</label>
            <input
              type="number"
              step="0.0001"
              min={-90}
              max={90}
              value={value.latitude}
              onChange={(e) => onChange({ ...value, latitude: Number(e.target.value) || 0 })}
              className="w-full px-2.5 py-1.5 bg-white border border-[#D4C3A8] rounded font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[#6B5E54] mb-1">Longitude (-180 to 180)</label>
            <input
              type="number"
              step="0.0001"
              min={-180}
              max={180}
              value={value.longitude}
              onChange={(e) => onChange({ ...value, longitude: Number(e.target.value) || 0 })}
              className="w-full px-2.5 py-1.5 bg-white border border-[#D4C3A8] rounded font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[#6B5E54] mb-1">IANA Timezone</label>
            <input
              type="text"
              value={value.timezone}
              onChange={(e) => onChange({ ...value, timezone: e.target.value })}
              placeholder="Asia/Kolkata"
              className="w-full px-2.5 py-1.5 bg-white border border-[#D4C3A8] rounded font-mono"
            />
          </div>
          <label className="sm:col-span-3 inline-flex items-center gap-2 text-[#4B3F36]">
            <input
              type="checkbox"
              checked={Boolean(value.coordinatesApproximate)}
              onChange={(e) => onChange({ ...value, coordinatesApproximate: e.target.checked })}
              className="rounded border-[#D4C3A8]"
            />
            <span>Birthplace coordinates are approximate</span>
          </label>
        </div>
      )}
    </div>
  );
};
