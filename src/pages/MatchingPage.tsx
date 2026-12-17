import React, { useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { FreeServiceSeoSection } from '../components/FreeServiceSeoSection';
import { FREE_SERVICES_SEO } from '../data/freeServicesSeo';
import { PlaceAutocomplete, type PlaceSelection } from '../components/PlaceAutocomplete';
import type { AshtakootaResult } from '../astrology/matching';

interface PartnerInput {
  name: string;
  birthDate: string;
  birthTime: string;
  place: PlaceSelection;
}

export const MatchingPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  const matchingSeo = FREE_SERVICES_SEO['kundli-matching'];
  const [bride, setBride] = useState<PartnerInput>({
    name: 'Ananya',
    birthDate: '1997-04-18',
    birthTime: '10:15',
    place: {
      placeName: 'Chandigarh, Chandigarh, India',
      city: 'Chandigarh',
      state: 'Chandigarh',
      country: 'India',
      latitude: 30.7333,
      longitude: 76.7794,
      timezone: 'Asia/Kolkata',
    },
  });

  const [groom, setGroom] = useState<PartnerInput>({
    name: 'Rohan',
    birthDate: '1995-11-09',
    birthTime: '16:40',
    place: {
      placeName: 'Mohali (SAS Nagar), Punjab, India',
      city: 'Mohali (SAS Nagar)',
      state: 'Punjab',
      country: 'India',
      latitude: 30.7046,
      longitude: 76.7179,
      timezone: 'Asia/Kolkata',
    },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    matching: AshtakootaResult;
    brideSummary: { name: string; lagna: string; rashi: string; nakshatra: string; manglik: boolean };
    groomSummary: { name: string; lagna: string; rashi: string; nakshatra: string; manglik: boolean };
  } | null>(null);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/astrology/matching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bride: {
            name: bride.name,
            gender: 'female',
            birthDate: bride.birthDate,
            birthTime: bride.birthTime,
            ...bride.place,
          },
          groom: {
            name: groom.name,
            gender: 'male',
            birthDate: groom.birthDate,
            birthTime: groom.birthTime,
            ...groom.place,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Matching failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compute Ashtakoota match.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Ashtakoota Guna Milan · Swiss Ephemeris Moon & Mars Check
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Vedic Kundli Matching</h1>
      </div>

      <form onSubmit={handleMatch} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { label: "Bride's Birth Details", state: bride, setter: setBride },
            { label: "Groom's Birth Details", state: groom, setter: setGroom },
          ].map(({ label, state, setter }) => (
            <div key={label} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#641E16]">{label}</h2>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={state.name}
                  onChange={(e) => setter({ ...state, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Birth Date</label>
                  <input
                    type="date"
                    required
                    value={state.birthDate}
                    onChange={(e) => setter({ ...state, birthDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Birth Time</label>
                  <input
                    type="time"
                    required
                    value={state.birthTime}
                    onChange={(e) => setter({ ...state, birthTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
                  />
                </div>
              </div>
              <PlaceAutocomplete
                value={state.place}
                onChange={(next) => setter({ ...state, place: next })}
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#641E16] hover:bg-[#D35400] text-white font-semibold rounded-lg text-sm"
        >
          <HeartHandshake className="w-4 h-4" />
          <span>{loading ? 'Calculating 36 Gunas...' : 'Calculate Ashtakoota Match'}</span>
        </button>
      </form>

      {error && <div className="p-4 bg-[#641E16] text-white rounded-xl text-sm">{error}</div>}

      {result && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div>
              <div className="text-xs uppercase font-semibold text-[#D35400]">Ashtakoota Score</div>
              <div className="font-mono text-4xl font-bold text-[#641E16] mt-1 tabular-nums">
                {result.matching.totalPoints} / {result.matching.maxPoints}
              </div>
              <div className="text-sm font-semibold text-[#29231F] mt-1">{result.matching.verdict}</div>
            </div>
            <div className="text-sm space-y-1">
              <div className="font-semibold text-[#641E16]">{result.brideSummary.name} (Bride)</div>
              <div className="text-xs text-[#4B3F36]">
                Lagna: {result.brideSummary.lagna} · Rashi: {result.brideSummary.rashi}
              </div>
              <div className="text-xs text-[#6B5E54]">
                {result.brideSummary.nakshatra} · Mangal Dosha: {result.brideSummary.manglik ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="text-sm space-y-1">
              <div className="font-semibold text-[#641E16]">{result.groomSummary.name} (Groom)</div>
              <div className="text-xs text-[#4B3F36]">
                Lagna: {result.groomSummary.lagna} · Rashi: {result.groomSummary.rashi}
              </div>
              <div className="text-xs text-[#6B5E54]">
                {result.groomSummary.nakshatra} · Mangal Dosha: {result.groomSummary.manglik ? 'Yes' : 'No'}
              </div>
            </div>
          </div>

          <div className="bg-[#FFF4E5] border border-[#F5B041] rounded-xl p-4 text-sm text-[#6E2C00] space-y-1">
            <div>
              <strong>Mangal Compatibility:</strong> {result.matching.mangalCompatibilityNote}
            </div>
            <div className="text-xs">
              Nadi Dosha: {result.matching.nadiDoshaPresent ? 'Present (Check Nakshatra/Padam/Rashi exceptions)' : 'Absent'} · Bhakoot Dosha:{' '}
              {result.matching.bhakootDoshaPresent ? 'Present' : 'Absent'}
            </div>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-left text-xs text-[#6B5E54]">
                  <th className="py-2.5 pr-3">Koota</th>
                  <th className="py-2.5 pr-3">Bride</th>
                  <th className="py-2.5 pr-3">Groom</th>
                  <th className="py-2.5 pr-3">Score</th>
                  <th className="py-2.5">Traditional Interpretation</th>
                </tr>
              </thead>
              <tbody>
                {result.matching.kootas.map((k) => (
                  <tr key={k.name} className="border-b border-[#F5EBDC] last:border-none">
                    <td className="py-2.5 pr-3 font-semibold text-[#641E16] whitespace-nowrap">{k.name}</td>
                    <td className="py-2.5 pr-3 text-xs">{k.brideValue}</td>
                    <td className="py-2.5 pr-3 text-xs">{k.groomValue}</td>
                    <td className="py-2.5 pr-3 font-mono tabular-nums font-bold whitespace-nowrap">
                      {k.obtainedPoints} / {k.maxPoints}
                    </td>
                    <td className="py-2.5 text-xs text-[#4B3F36]">{k.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FreeServiceSeoSection
        title={matchingSeo.editorialTitle}
        subtitle={matchingSeo.editorialSubtitle}
        sections={matchingSeo.sections}
        tableTitle={matchingSeo.tableTitle}
        tableColumns={matchingSeo.tableColumns}
        tableRows={matchingSeo.tableRows}
        faqs={matchingSeo.faqs}
        relatedLinks={matchingSeo.relatedLinks}
        navigate={navigate}
      />
    </div>
  );
};
