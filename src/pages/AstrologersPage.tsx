import React, { useMemo, useState } from 'react';
import { Calendar, FileText, MessageSquare, Phone, Search, Video } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ASTROLOGER_CATEGORIES } from '../data/catalog';

interface AstrologersPageProps {
  navigate: (path: string) => void;
}

export const AstrologersPage: React.FC<AstrologersPageProps> = ({ navigate }) => {
  const { astrologers } = useApp();
  const initialCategory = new URLSearchParams(window.location.search).get('category') || 'All';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [maxRate, setMaxRate] = useState(100);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = astrologers.filter((a) => {
      if (!a.isActive) return false;
      if (onlineOnly && !a.isOnline) return false;
      if (a.chatPricePerMin > maxRate) return false;
      if (selectedCategory !== 'All' && !a.specializations.includes(selectedCategory)) return false;
      if (selectedLanguage !== 'All' && !a.languages.includes(selectedLanguage)) return false;
      if (
        q &&
        !a.displayName.toLowerCase().includes(q) &&
        !a.bio.toLowerCase().includes(q) &&
        !a.specializations.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.chatPricePerMin - b.chatPricePerMin);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.chatPricePerMin - a.chatPricePerMin);
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [astrologers, onlineOnly, maxRate, selectedCategory, selectedLanguage, searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          India &amp; Worldwide Online Consultations · Direct Line 73801-23661
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
          Talk to Verified Vedic Astrologers
        </h1>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Search Name or Expertise</label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#8A7B6D] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Ms. Bala, Mr. Rajesh Kaushik, Vastu..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Specialization</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
          >
            <option value="All">All Disciplines</option>
            {ASTROLOGER_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Language</label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Max Chat ₹{maxRate}/min
          </label>
          <input
            type="range"
            min={15}
            max={100}
            step={5}
            value={maxRate}
            onChange={(e) => setMaxRate(Number(e.target.value))}
            className="w-full accent-[#D35400]"
          />
        </div>

        <div className="space-y-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg bg-white"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Chat Rate: Low to High</option>
            <option value="price_desc">Chat Rate: High to Low</option>
          </select>
          <label className="inline-flex items-center gap-2 text-xs text-[#4B3F36]">
            <input
              type="checkbox"
              checked={onlineOnly}
              onChange={(e) => setOnlineOnly(e.target.checked)}
              className="rounded border-[#D4C3A8]"
            />
            <span>Available online now</span>
          </label>
        </div>
      </div>

      {/* Astrologer Directory */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-8 text-center text-sm text-[#6B5E54]">
          No astrologers matched your current filter criteria. Try clearing filters or resetting the rate slider.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((astro) => (
            <div
              key={astro.id}
              className="bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden flex flex-col sm:flex-row lg:flex-col xl:flex-row"
            >
              <div className="w-full aspect-[4/3] sm:aspect-auto sm:w-48 lg:w-full lg:aspect-[4/3] xl:aspect-auto xl:w-48 shrink-0 bg-[#F5EBD6]">
                <img src={astro.imageUrl} alt={astro.displayName} className="w-full h-full object-cover object-top" />
              </div>
              <div className="p-4 sm:p-5 lg:p-6 flex-1 min-w-0 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h2 className="font-display text-2xl font-bold text-[#641E16] min-w-0">{astro.displayName}</h2>
                    <span className={`text-xs font-semibold shrink-0 ${astro.isOnline ? 'text-[#1E6B3A]' : 'text-[#6B5E54]'}`}>
                      {astro.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#D35400]">{astro.specializations.join(' · ')}</p>
                  <p className="text-xs text-[#6B5E54]">
                    Languages: {astro.languages.join(' · ')} · {astro.scheduleNote}
                  </p>
                  <p className="text-sm text-[#4B3F36] leading-relaxed">{astro.bio}</p>
                </div>

                <div className="pt-3 border-t border-[#F2E6D0] space-y-3">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums font-bold text-[#29231F]">
                      <span>Chat ₹{astro.chatPricePerMin}/m</span>
                      <span>Voice ₹{astro.callPricePerMin}/m</span>
                      <span>Video ₹{astro.videoPricePerMin}/m</span>
                    </div>
                    <div className="text-[#6B5E54]">
                      {astro.ratingCount > 0 && astro.ratingAvg
                        ? `${astro.ratingAvg.toFixed(1)}/5 (${astro.ratingCount})`
                        : 'Reviews appear post-session'}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=chat`)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold bg-[#D35400] hover:bg-[#641E16] text-white rounded-lg"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>Start Chat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=voice`)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>Voice Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/consultations?astrologer=${astro.id}&channel=video`)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
                    >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>Video Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/appointments?astrologer=${astro.id}`)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Book</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/ask-question?astrologer=${astro.id}`)}
                      className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold border border-[#D4C3A8] hover:border-[#D35400] text-[#641E16] rounded-lg"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Ask Question</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
