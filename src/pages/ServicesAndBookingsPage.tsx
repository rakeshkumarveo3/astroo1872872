import React, { useEffect, useState } from 'react';
import { Calendar, Check, CheckCircle2, FileText, Phone, Sparkles } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';

export const PaidQuestionsPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const {
    isAuthenticated,
    isProfileComplete,
    openAuthModal,
    refreshUserDoc,
    astrologers,
    questionPackages,
    notify,
  } = useApp();
  const initialAstro = new URLSearchParams(window.location.search).get('astrologer') || astrologers[0]?.id || 'ms-bala';

  const [astrologerId, setAstrologerId] = useState(initialAstro);
  const [packageCode, setPackageCode] = useState(questionPackages[0]?.code || 'Q_SINGLE');
  const [category, setCategory] = useState('Career');
  const [birthSummary, setBirthSummary] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (questionPackages.length > 0 && !questionPackages.some((p) => p.code === packageCode)) {
      setPackageCode(questionPackages[0].code);
    }
  }, [questionPackages, packageCode]);

  const pkg = questionPackages.find((p) => p.code === packageCode) || questionPackages[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) {
      notify('No active question packages are currently available.', 'error');
      return;
    }
    if (!isProfileComplete) {
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      notify('Please complete your registration with Phone Number before submitting a question.', 'info');
      return;
    }
    setSubmitting(true);
    try {
      const apiRes = await authFetch('/api/account/questions', {
        method: 'POST',
        body: JSON.stringify({
          astrologerId,
          category,
          packageCode: pkg.code,
          questionText: questionText.trim(),
          birthSummary: birthSummary.trim(),
          amountInr: pkg.priceInr,
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(apiData.error || 'Unable to submit paid question.');
      }

      await refreshUserDoc();
      notify('Paid question submitted! Track status and answer in My Account.', 'success');
      navigate('/dashboard');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit paid question.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Written Jyotish Analysis · Human Astrologer Review
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Ask an Astrologer (Paid Question)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {questionPackages.map((p) => (
          <button
            key={p.code}
            type="button"
            onClick={() => setPackageCode(p.code)}
            className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between ${
              pkg?.code === p.code ? 'bg-[#FFF4E5] border-[#D35400]' : 'bg-white border-[#E5D5B8]'
            }`}
          >
            <div>
              <div className="flex justify-between items-start gap-2">
                <span className="font-display text-xl font-bold text-[#641E16]">{p.title}</span>
                <span className="font-mono font-bold text-[#D35400] shrink-0">
                  ₹{p.priceInr}
                  {p.originalPriceInr && p.originalPriceInr > p.priceInr && (
                    <span className="block text-[11px] line-through text-[#8D7F73] font-normal">
                      ₹{p.originalPriceInr}
                    </span>
                  )}
                </span>
              </div>
              <div className="text-xs text-[#6B5E54] mt-1">{p.sla}</div>
              <p className="text-xs text-[#4B3F36] mt-2 leading-relaxed">{p.description}</p>
            </div>
            {p.highlights && p.highlights.length > 0 && (
              <ul className="mt-3 pt-2 border-t border-[#EFE3CE] space-y-1 text-[11px] text-[#6B5E54]">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5">
                    <Check className="w-3 h-3 text-[#D35400] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Astrologer</label>
            <select
              value={astrologerId}
              onChange={(e) => setAstrologerId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              {astrologers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.displayName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Topic Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              {['Career', 'Marriage & Matching', 'Business & Finance', 'Education', 'Family & Vastu', 'Spiritual Guidance'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Birth Details (Date, Time, Birthplace)
          </label>
          <input
            type="text"
            required
            value={birthSummary}
            onChange={(e) => setBirthSummary(e.target.value)}
            placeholder="e.g. 15 Aug 1995, 08:30 AM, Mohali, Punjab"
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Your Question</label>
          <textarea
            required
            rows={4}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Describe your situation clearly so the astrologer can examine your Dasha and divisional charts..."
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !pkg}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#641E16] hover:bg-[#D35400] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          <FileText className="w-4 h-4" />
          <span>{submitting ? 'Submitting...' : `Submit & Pay ₹${pkg?.priceInr ?? 0} via Wallet`}</span>
        </button>
      </form>
    </div>
  );
};

export const AppointmentsPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const {
    isAuthenticated,
    isProfileComplete,
    openAuthModal,
    refreshUserDoc,
    astrologers,
    consultationPackages,
    spiritualServices,
    notify,
  } = useApp();
  const searchParams = new URLSearchParams(window.location.search);
  const initialType = searchParams.get('type');
  const initialServiceId = searchParams.get('serviceId');
  const initialPkgId = searchParams.get('packageId') || searchParams.get('package');
  const initialAstro = searchParams.get('astrologer') || astrologers[0]?.id || 'ms-bala';

  const [mode, setMode] = useState<'consultation' | 'spiritual'>(
    initialType === 'spiritual' || initialServiceId ? 'spiritual' : 'consultation'
  );
  const [astrologerId, setAstrologerId] = useState(initialAstro);
  const [pkgId, setPkgId] = useState(
    initialPkgId || consultationPackages[0]?.id || 'pkg_30'
  );
  const [spiritualId, setSpiritualId] = useState(
    initialServiceId || spiritualServices[0]?.id || 'sp_vastu'
  );
  const [channel, setChannel] = useState<'video' | 'voice' | 'phone' | 'in_person'>('video');
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialPkgId && consultationPackages.some((p) => p.id === initialPkgId)) {
      setPkgId(initialPkgId);
      setMode('consultation');
    }
    if (initialServiceId && spiritualServices.some((s) => s.id === initialServiceId)) {
      setSpiritualId(initialServiceId);
      setMode('spiritual');
    }
  }, [initialPkgId, initialServiceId, consultationPackages, spiritualServices]);

  const parseDurationMinutes = (durationStr: string): number => {
    const match = durationStr.match(/(\d+)\s*(min|hr|hour)/i);
    if (!match) return 60;
    const num = parseInt(match[1], 10);
    if (match[2].toLowerCase().startsWith('hr')) {
      return num * 60;
    }
    return num || 60;
  };

  const selectedAstro = astrologers.find((a) => a.id === astrologerId) || astrologers[0];
  const selectedPkg = consultationPackages.find((p) => p.id === pkgId) || consultationPackages[0];
  const selectedSpiritual = spiritualServices.find((s) => s.id === spiritualId) || spiritualServices[0];

  const currentTitle = mode === 'consultation' ? (selectedPkg?.title || 'Consultation') : (selectedSpiritual?.title || 'Spiritual Service');
  const currentPrice = mode === 'consultation' ? (selectedPkg?.priceInr ?? 0) : (selectedSpiritual?.priceInr ?? 0);
  const currentDurationMinutes = mode === 'consultation'
    ? (selectedPkg?.durationMinutes ?? 30)
    : parseDurationMinutes(selectedSpiritual?.duration || '60 Mins');

  const TIME_SLOTS = ['10:00', '11:00', '12:30', '15:00', '16:30', '18:00', '19:30'];

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'consultation' && !selectedPkg) {
      notify('Please select an active consultation package.', 'error');
      return;
    }
    if (mode === 'spiritual' && !selectedSpiritual) {
      notify('Please select an active spiritual or vastu service.', 'error');
      return;
    }
    if (!isProfileComplete) {
      openAuthModal(isAuthenticated ? 'complete' : 'register');
      notify('Please complete your registration with Phone Number before booking a slot.', 'info');
      return;
    }
    setSubmitting(true);

    try {
      const apiRes = await authFetch('/api/account/bookings', {
        method: 'POST',
        body: JSON.stringify({
          astrologerId,
          packageTitle: currentTitle,
          channel,
          scheduledDate: date,
          scheduledTime: timeSlot,
          durationMinutes: currentDurationMinutes,
          amountInr: currentPrice,
          notes: notes.trim(),
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        throw new Error(apiData.error || 'Unable to reserve appointment slot.');
      }

      await refreshUserDoc();
      notify('Appointment confirmed! View or reschedule anytime in My Account.', 'success');
      navigate('/dashboard');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to book slot.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Double-Booking Protected · Worldwide Online, Mohali &amp; Chandigarh
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Book Fixed Consultation Appointment</h1>
      </div>

      {/* Mode Tabs */}
      <div className="flex overflow-x-auto border-b border-[#E5D5B8] gap-4 sm:gap-6">
        <button
          type="button"
          onClick={() => setMode('consultation')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
            mode === 'consultation'
              ? 'border-[#D35400] text-[#641E16]'
              : 'border-transparent text-[#8D7F73] hover:text-[#641E16]'
          }`}
        >
          Scheduled Consultation Packages
        </button>
        <button
          type="button"
          onClick={() => setMode('spiritual')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
            mode === 'spiritual'
              ? 'border-[#D35400] text-[#641E16]'
              : 'border-transparent text-[#8D7F73] hover:text-[#641E16]'
          }`}
        >
          Spiritual, Vastu &amp; Muhurta Services
        </button>
      </div>

      {/* Selection Cards */}
      {mode === 'consultation' ? (
        consultationPackages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {consultationPackages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPkgId(p.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between ${
                  selectedPkg?.id === p.id ? 'bg-[#FFF4E5] border-[#D35400]' : 'bg-white border-[#E5D5B8]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-display text-lg font-bold text-[#641E16]">{p.title}</span>
                    <span className="font-mono font-bold text-[#D35400] shrink-0">
                      ₹{p.priceInr}
                      {p.originalPriceInr && p.originalPriceInr > p.priceInr && (
                        <span className="block text-[11px] line-through text-[#8D7F73] font-normal">
                          ₹{p.originalPriceInr}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B5E54] mt-1">
                    {p.durationMinutes} mins{p.deliveryMode ? ` · ${p.deliveryMode}` : ''}
                  </div>
                  <p className="text-xs text-[#4B3F36] mt-2 leading-relaxed">{p.description}</p>
                </div>
                {p.highlights && p.highlights.length > 0 && (
                  <ul className="mt-3 pt-2 border-t border-[#EFE3CE] space-y-1 text-[11px] text-[#6B5E54]">
                    {p.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-[#D35400] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            ))}
          </div>
        )
      ) : (
        spiritualServices.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {spiritualServices.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSpiritualId(s.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between ${
                  selectedSpiritual?.id === s.id ? 'bg-[#FFF4E5] border-[#D35400]' : 'bg-white border-[#E5D5B8]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-display text-lg font-bold text-[#641E16]">{s.title}</span>
                    <span className="font-mono font-bold text-[#D35400] shrink-0">
                      ₹{s.priceInr}
                      {s.originalPriceInr && s.originalPriceInr > s.priceInr && (
                        <span className="block text-[11px] line-through text-[#8D7F73] font-normal">
                          ₹{s.originalPriceInr}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B5E54] mt-1">
                    {s.duration} {s.deliveryMode ? `· ${s.deliveryMode}` : ''}
                  </div>
                  <p className="text-xs text-[#4B3F36] mt-2 leading-relaxed">{s.description}</p>
                </div>
                {s.highlights && s.highlights.length > 0 && (
                  <ul className="mt-3 pt-2 border-t border-[#EFE3CE] space-y-1 text-[11px] text-[#6B5E54]">
                    {s.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-[#D35400] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            ))}
          </div>
        )
      )}

      <form onSubmit={handleBook} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Astrologer</label>
            <select
              value={astrologerId}
              onChange={(e) => setAstrologerId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              {astrologers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.displayName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
              {mode === 'consultation' ? 'Consultation Package' : 'Spiritual / Vastu Service'}
            </label>
            <select
              value={mode === 'consultation' ? (selectedPkg?.id || '') : (selectedSpiritual?.id || '')}
              onChange={(e) => {
                if (mode === 'consultation') setPkgId(e.target.value);
                else setSpiritualId(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              {mode === 'consultation'
                ? consultationPackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.durationMinutes} mins) — ₹{p.priceInr}
                    </option>
                  ))
                : spiritualServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.duration}) — ₹{s.priceInr}
                    </option>
                  ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Format</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as typeof channel)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="video">Video Consultation</option>
              <option value="voice">Online Voice Call</option>
              <option value="phone">Phone Call (73801-23661 Desk)</option>
              <option value="in_person">In-Person (Mohali / Chandigarh)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Date</label>
            <input
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-2">Available Time Slots (IST)</label>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTimeSlot(s)}
                className={`px-4 py-2 text-xs font-mono font-semibold rounded-lg border ${
                  timeSlot === s ? 'bg-[#641E16] text-white border-[#641E16]' : 'bg-white border-[#D4C3A8] text-[#4B3F36]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Birth Info / Agenda Notes</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share birth date/time/place or specific requirements..."
            className="w-full px-3 py-2 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || (mode === 'consultation' ? !selectedPkg : !selectedSpiritual)}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#D35400] hover:bg-[#641E16] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
        >
          <Calendar className="w-4 h-4" />
          <span>{submitting ? 'Reserving Slot...' : `Confirm Booking · ₹${currentPrice}`}</span>
        </button>
      </form>
    </div>
  );
};

export const SpiritualServicesPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { settings, spiritualServices } = useApp();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
          Personalized Remedies, Vastu & Vedic Rituals
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">Spiritual, Vastu & Muhurta Services</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {spiritualServices.map((srv) => (
          <div key={srv.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D35400]">
                  <Sparkles className="w-4 h-4" />
                  <span>{srv.category || 'Spiritual Service'}</span>
                </div>
                {srv.isFeatured && (
                  <span className="px-2 py-0.5 rounded bg-[#FFF4E5] text-[#D35400] text-[10px] font-semibold">
                    Featured
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#641E16]">{srv.title}</h2>
              {srv.deliveryMode && (
                <div className="text-xs font-medium text-[#6B5E54]">{srv.deliveryMode}</div>
              )}
              <p className="text-sm text-[#4B3F36] leading-relaxed">{srv.description}</p>
              {srv.highlights && srv.highlights.length > 0 && (
                <ul className="pt-2 border-t border-[#F2E6D0] space-y-1 text-xs text-[#6B5E54]">
                  {srv.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#D35400] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="pt-4 border-t border-[#F2E6D0] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono font-bold text-[#641E16] tabular-nums">
                  ₹{srv.priceInr}
                  {srv.originalPriceInr && srv.originalPriceInr > srv.priceInr && (
                    <span className="ml-1.5 text-xs font-normal line-through text-[#8D7F73]">
                      ₹{srv.originalPriceInr}
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#6B5E54]">{srv.duration}</div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/appointments?type=spiritual&serviceId=${encodeURIComponent(srv.id)}`)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{srv.ctaLabel || 'Book / Inquire'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#641E16] text-[#FFF9EF] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-sm">
          Need on-site Vastu review or Griha Pravesh Muhurta in <strong>{settings.serviceArea}</strong>?
        </div>
        <a
          href={`tel:${settings.contactPhone}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D35400] text-white text-xs font-semibold rounded-lg"
        >
          <Phone className="w-4 h-4" />
          <span>Call {settings.contactPhone}</span>
        </a>
      </div>
    </div>
  );
};
