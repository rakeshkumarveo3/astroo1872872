import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Edit3,
  Eye,
  EyeOff,
  Flame,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { authFetch } from '../lib/authClient';
import { HawanFlameOrbitVisual } from '../components/HawanFlameOrbitVisual';
import { HawanPackageEditorModal } from '../components/HawanPackageEditorModal';
import {
  BAGLAMUKHI_BANKHANDI_GALLERY,
  BAGLAMUKHI_HAWAN_FAQS,
  BAGLAMUKHI_TEMPLE_HERITAGE,
  HAWAN_VIDHI_STEPS,
  ONLINE_VS_OFFLINE_MODES,
  PITAMBARA_SAMAGRI_PILLARS,
  VEDIC_HAWAN_FAQS,
  type HawanFaqItem,
  type HawanRitualPackage,
} from '../data/hawanCatalog';

interface HawanBookingDeskProps {
  category: 'vedic_hawan' | 'baglamukhi_hawan';
  packages: HawanRitualPackage[];
  selectedRitualId: string;
  onSelectRitualId: (id: string) => void;
  mode: 'online' | 'offline';
  onModeChange: (mode: 'online' | 'offline') => void;
  accentTone: 'vedic' | 'baglamukhi';
}

const HawanBookingDesk: React.FC<HawanBookingDeskProps> = ({
  category,
  packages,
  selectedRitualId,
  onSelectRitualId,
  mode,
  onModeChange,
  accentTone,
}) => {
  const { userDoc, settings, notify } = useApp();
  const [yajamanaName, setYajamanaName] = useState(userDoc?.displayName || '');
  const [phone, setPhone] = useState(userDoc?.phone || '');
  const [gotra, setGotra] = useState('');
  const [nakshatraOrRashi, setNakshatraOrRashi] = useState('');
  const [preferredDate, setPreferredDate] = useState(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
  const [cityOrLocation, setCityOrLocation] = useState(mode === 'offline' ? 'Mohali / Chandigarh' : 'Online Video Call');
  const [samagriByPandit, setSamagriByPandit] = useState(true);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{ referenceId: string; message: string } | null>(null);

  const activePkg = packages.find((p) => p.id === selectedRitualId) || packages[0];
  const isBaglamukhi = accentTone === 'baglamukhi';

  const handleModeSwitch = (nextMode: 'online' | 'offline') => {
    onModeChange(nextMode);
    if (nextMode === 'online' && (cityOrLocation === 'Mohali / Chandigarh' || !cityOrLocation.trim())) {
      setCityOrLocation('Online Live Sankalpa');
    } else if (nextMode === 'offline' && cityOrLocation === 'Online Live Sankalpa') {
      setCityOrLocation('Mohali / Chandigarh');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePkg) {
      notify('No active Hawan packages are currently available.', 'error');
      return;
    }
    setSubmitting(true);
    setConfirmation(null);
    try {
      const res = await fetch('/api/hawan/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          ritualId: activePkg.id,
          ritualTitle: activePkg.title,
          mode,
          yajamanaName: yajamanaName.trim(),
          phone: phone.trim(),
          gotra: gotra.trim(),
          nakshatraOrRashi: nakshatraOrRashi.trim(),
          preferredDate,
          cityOrLocation: cityOrLocation.trim(),
          samagriByPandit,
          notes: notes.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to register Sankalpa request.');
      }
      setConfirmation({ referenceId: json.referenceId, message: json.message });
      notify(`Sankalpa request ${json.referenceId} registered.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="hawan-booking-desk"
      className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#F2E6D0] pb-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            Online Live Video · Offline On-Site Pandit · {settings.serviceArea}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
            {isBaglamukhi ? 'Book Maa Baglamukhi Hawan & Sankalpa' : 'Book Vedic Hawan & Sankalpa'}
          </h2>
        </div>
        <div className="flex flex-wrap sm:flex-nowrap w-full sm:w-auto rounded-lg border border-[#D4C3A8] p-1 bg-[#FFF9EF] self-start lg:self-auto gap-1">
          <button
            type="button"
            onClick={() => handleModeSwitch('online')}
            className={`flex-1 sm:flex-none justify-center min-h-[40px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
              mode === 'online' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36] hover:text-[#641E16]'
            }`}
          >
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span>Online Live Sankalpa</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('offline')}
            className={`flex-1 sm:flex-none justify-center min-h-[40px] inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
              mode === 'offline' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36] hover:text-[#641E16]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Offline On-Site Pandit</span>
          </button>
        </div>
      </div>

      {confirmation && (
        <div className="bg-[#FFF4E5] border border-[#D35400] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#D35400]">
              Booking Reference · {confirmation.referenceId}
            </div>
            <p className="text-sm text-[#29231F] font-medium">{confirmation.message}</p>
          </div>
          <a
            href={`tel:${settings.contactPhone}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call {settings.contactPhone}</span>
          </a>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">Selected Hawan / Anushthan</label>
          <select
            value={activePkg?.id || ''}
            onChange={(e) => onSelectRitualId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg bg-white text-[#29231F]"
          >
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} — ₹
                {(mode === 'online' ? p.onlinePriceInr : p.offlinePriceInr).toLocaleString('en-IN')} ({mode === 'online' ? 'Online' : 'Offline'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Yajamana Full Name *
          </label>
          <input
            type="text"
            required
            value={yajamanaName}
            onChange={(e) => setYajamanaName(e.target.value)}
            placeholder="Full name for Vedic Sankalpa"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Mobile / WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit phone or WhatsApp number"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Gotra (Optional)
          </label>
          <input
            type="text"
            value={gotra}
            onChange={(e) => setGotra(e.target.value)}
            placeholder="e.g. Kashyap, Bharadwaj (or unknown)"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Janam Rashi / Nakshatra (Optional)
          </label>
          <input
            type="text"
            value={nakshatraOrRashi}
            onChange={(e) => setNakshatraOrRashi(e.target.value)}
            placeholder="e.g. Rohini / Vrishabha"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Preferred Ritual Date *
          </label>
          <input
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg font-mono tabular-nums"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            {mode === 'offline' ? 'City & Venue Area (Mohali / Chandigarh / Other) *' : 'Current City & Country (for Timezone Sync) *'}
          </label>
          <input
            type="text"
            required
            value={cityOrLocation}
            onChange={(e) => setCityOrLocation(e.target.value)}
            placeholder={mode === 'offline' ? 'e.g. Sector 70, Mohali or Sector 17, Chandigarh' : 'e.g. Chandigarh / Toronto / London'}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-[#4B3F36] cursor-pointer">
            <input
              type="checkbox"
              checked={samagriByPandit}
              onChange={(e) => setSamagriByPandit(e.target.checked)}
              className="w-4 h-4 accent-[#D35400]"
            />
            <span>
              {mode === 'online'
                ? 'Arrange complete Vedic Samagri, pure cow ghee & optional Prasad/Bhasma dispatch'
                : 'Include complete authentic Samagri Kit brought by our Vedic Pandit'}
            </span>
          </label>
          <div className="text-xs font-mono font-semibold text-[#641E16] tabular-nums">
            Indicative Dakshina: ₹
            {(activePkg ? (mode === 'online' ? activePkg.onlinePriceInr : activePkg.offlinePriceInr) : 0).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#6B5E54] mb-1">
            Sankalpa Intention / Special Muhurta Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isBaglamukhi
                ? 'Share family names to include in Sankalpa or questions on Pitambara Yantra consecration...'
                : 'Share occasion details (Griha Pravesh, Navagraha Dasha shanti, business launch) or preferred morning Muhurta...'
            }
            className="w-full px-3.5 py-2.5 text-sm border border-[#D4C3A8] rounded-lg"
          />
        </div>

        <div className="md:col-span-2 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className={`w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white rounded-lg transition-colors ${
              isBaglamukhi ? 'bg-[#B45309] hover:bg-[#641E16]' : 'bg-[#D35400] hover:bg-[#641E16]'
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{submitting ? 'Registering Sankalpa...' : 'Request Muhurta & Confirm Hawan Booking'}</span>
          </button>
          <a
            href={`tel:${settings.contactPhone}`}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#D4C3A8] hover:border-[#641E16] text-sm font-semibold text-[#641E16] rounded-lg transition-colors"
          >
            <Phone className="w-4 h-4 text-[#D35400] shrink-0" />
            <span>Direct Desk: {settings.contactPhone}</span>
          </a>
        </div>
      </form>
    </section>
  );
};

const FaqAccordion: React.FC<{ items: HawanFaqItem[] }> = ({ items }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="divide-y divide-[#E5D5B8] border border-[#E5D5B8] rounded-2xl bg-white overflow-hidden">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full text-left px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-[#FFF9EF] transition-colors"
            >
              <span className="font-display text-lg sm:text-xl font-bold text-[#641E16]">{item.q}</span>
              <ChevronDown
                className={`w-5 h-5 text-[#D35400] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <div className="px-4 sm:px-6 pb-5 text-sm text-[#4B3F36] leading-relaxed">{item.a}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

function useHawanCatalogWithAdmin(
  serviceType: 'vedic_hawan' | 'baglamukhi_hawan',
  publicPackages: HawanRitualPackage[]
) {
  const { isAdmin, refreshCatalog, notify } = useApp();
  const [adminPackages, setAdminPackages] = useState<HawanRitualPackage[] | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<HawanRitualPackage | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAdminPackages = useCallback(async () => {
    if (!isAdmin) {
      setAdminPackages(null);
      return;
    }
    try {
      const res = await authFetch('/api/admin/services');
      if (!res.ok) return;
      const data = await res.json();
      const list =
        serviceType === 'baglamukhi_hawan'
          ? (data.baglamukhiHawanPackages as HawanRitualPackage[] | undefined)
          : (data.vedicHawanPackages as HawanRitualPackage[] | undefined);
      if (Array.isArray(list)) {
        setAdminPackages(list);
      }
    } catch {
      // Fall back silently to public catalog if admin endpoint is temporarily unreachable
    }
  }, [isAdmin, serviceType]);

  useEffect(() => {
    void loadAdminPackages();
  }, [loadAdminPackages]);

  const displayedPackages = isAdmin && adminPackages ? adminPackages : publicPackages;
  const activePackages = useMemo(
    () => displayedPackages.filter((pkg) => pkg.isActive !== false),
    [displayedPackages]
  );

  const openCreate = () => {
    setConfirmDeleteId(null);
    setEditingPackage(null);
    setEditorOpen(true);
  };

  const openEdit = (pkg: HawanRitualPackage) => {
    setConfirmDeleteId(null);
    setEditingPackage(pkg);
    setEditorOpen(true);
  };

  const handleSaved = async () => {
    await Promise.all([loadAdminPackages(), refreshCatalog()]);
  };

  const handleToggleActive = async (pkg: HawanRitualPackage) => {
    const nextActive = !(pkg.isActive !== false);
    setBusyId(pkg.id);
    setConfirmDeleteId(null);
    try {
      const res = await authFetch(`/api/admin/services/${serviceType}/${encodeURIComponent(pkg.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update visibility.');
      await Promise.all([loadAdminPackages(), refreshCatalog()]);
      notify(`"${pkg.title}" is now ${nextActive ? 'visible' : 'hidden'} on the storefront.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Visibility update failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (pkg: HawanRitualPackage) => {
    setBusyId(pkg.id);
    try {
      const res = await authFetch(`/api/admin/services/${serviceType}/${encodeURIComponent(pkg.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete Hawan service.');
      setConfirmDeleteId(null);
      await Promise.all([loadAdminPackages(), refreshCatalog()]);
      notify(`Deleted "${pkg.title}".`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return {
    isAdmin,
    notify,
    displayedPackages,
    activePackages,
    editorOpen,
    setEditorOpen,
    editingPackage,
    confirmDeleteId,
    setConfirmDeleteId,
    busyId,
    openCreate,
    openEdit,
    handleSaved,
    handleToggleActive,
    handleDelete,
  };
}

const HawanCardAdminControls: React.FC<{
  pkg: HawanRitualPackage;
  isBusy: boolean;
  isConfirmingDelete: boolean;
  onEdit: () => void;
  onToggleActive: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}> = ({
  pkg,
  isBusy,
  isConfirmingDelete,
  onEdit,
  onToggleActive,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) => {
  const active = pkg.isActive !== false;
  return (
    <div className="pt-3 border-t border-[#F2E6D0] flex flex-wrap items-center justify-between gap-2">
      <span className="text-[11px] font-semibold text-[#6B5E54]">
        Admin Controls · {active ? 'Visible' : 'Hidden'}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          disabled={isBusy}
          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D4C3A8] bg-[#FFF9EF] text-[#641E16] hover:border-[#D35400] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <Edit3 className="w-3.5 h-3.5 shrink-0" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={onToggleActive}
          disabled={isBusy}
          className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D4C3A8] bg-white text-[#4B3F36] hover:border-[#641E16] hover:text-[#641E16] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          {active ? <EyeOff className="w-3.5 h-3.5 shrink-0" /> : <Eye className="w-3.5 h-3.5 shrink-0" />}
          <span>{active ? 'Hide' : 'Show'}</span>
        </button>
        {isConfirmingDelete ? (
          <>
            <button
              type="button"
              onClick={onConfirmDelete}
              disabled={isBusy}
              className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-red-700 hover:bg-red-800 text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{isBusy ? 'Deleting...' : 'Confirm'}</span>
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              disabled={isBusy}
              aria-label="Cancel delete"
              className="min-h-[36px] inline-flex items-center justify-center px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#D4C3A8] bg-white text-[#4B3F36] hover:text-[#641E16] transition-colors shrink-0 disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onRequestDelete}
            disabled={isBusy}
            className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const HawanLandingPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { settings, vedicHawanPackages } = useApp();
  const [mode, setMode] = useState<'online' | 'offline'>('online');
  const [selectedRitualId, setSelectedRitualId] = useState(vedicHawanPackages[0]?.id || 'hawan_navagraha');
  const hawanAdmin = useHawanCatalogWithAdmin('vedic_hawan', vedicHawanPackages);

  useEffect(() => {
    const fallbackList =
      hawanAdmin.activePackages.length > 0 ? hawanAdmin.activePackages : hawanAdmin.displayedPackages;
    if (fallbackList.length > 0 && !fallbackList.some((p) => p.id === selectedRitualId)) {
      setSelectedRitualId(fallbackList[0].id);
    }
  }, [hawanAdmin.activePackages, hawanAdmin.displayedPackages, selectedRitualId]);

  const selectAndScroll = (ritualId: string) => {
    setSelectedRitualId(ritualId);
    document.getElementById('hawan-booking-desk')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. Cosmic Agni & Revolving Planetary Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#29231F] via-[#3E1A12] to-[#241814] text-[#FFF9EF] border-b border-[#543222]">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(circle at 74% 48%, rgba(255, 153, 51, 0.34), transparent 55%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="order-2 lg:order-1 lg:col-span-6 space-y-5 lg:space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF9933]">
              Online Live Sankalpa Worldwide · Offline Pandits Available in Mohali &amp; Chandigarh
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.08] tracking-tight text-[#FFF9EF]">
              Sacred Vedic Hawan, Navagraha Yagya &amp; Agni Hotra Services
            </h1>
            <p className="text-base sm:text-lg text-[#E8DAC3] max-w-xl leading-relaxed">
              Invoke Vedic Agni harmony through authentic Shastric chanting, nine planetary Samidha woods, and pure cow ghee—performed live online via two-way video Sankalpa or in person at your home and office across {settings.serviceArea}.
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 sm:gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => document.getElementById('hawan-booking-desk')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#D35400] hover:bg-[#FF9933] text-white font-semibold rounded-lg transition-colors"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Book Online / Offline Hawan</span>
              </button>
              <a
                href={`tel:${settings.contactPhone}`}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-[#FFF9EF] border border-[#D4AF37]/45 font-semibold rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FF9933] shrink-0" />
                <span>Call {settings.contactPhone}</span>
              </a>
            </div>
            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#C7B8A5]">
              <span>Ms. Bala &amp; Mr. Rajesh Kaushik Muhurta Review</span>
              <span>·</span>
              <span>Swiss Ephemeris Panchang Timing</span>
              <span>·</span>
              <span>Pure Samagri &amp; Cow Ghee</span>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6 flex items-center justify-center">
            <HawanFlameOrbitVisual variant="vedic" />
          </div>
        </div>
      </section>

      {/* 2. Online vs Offline Hawan Architecture + Editorial Imagery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#E5D5B8] bg-[#29231F] aspect-[16/9]">
            <img
              src="/src/assets/images/hawan_sacred_fire_1797386978942.jpg"
              alt="Traditional Vedic Havan Kund with blazing sacred Agni flames, copper Kalash, mango leaves, and pure cow ghee Samagri"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
              Dual Mode Sacred Seva
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">
              Perform Authentic Hawan Online or In Person
            </h2>
            <p className="text-sm text-[#4B3F36] leading-relaxed">
              Whether your family resides overseas and needs an interactive <strong>Online E-Hawan with live Gotra Sankalpa</strong>, or you are welcoming a new home in Mohali, Chandigarh, Panchkula, or Punjab and require an <strong>Offline Pandit Ji for Griha Pravesh &amp; Vastu Shanti Hawan</strong>, every ritual follows classical Yajurveda and Rigveda injunctions.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/panchang')}
                className="text-xs font-semibold text-[#D35400] hover:underline inline-flex items-center gap-1"
              >
                <span>Check Today’s Shubh Muhurta &amp; Rahu Kalam</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/baglamukhi-hawan')}
                className="text-xs font-semibold text-[#641E16] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore Maa Baglamukhi Hawan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ONLINE_VS_OFFLINE_MODES.map((m) => {
            const active = mode === m.mode;
            return (
              <div
                key={m.mode}
                className={`rounded-2xl border p-6 sm:p-8 space-y-4 transition-colors ${
                  active ? 'bg-white border-[#D35400]' : 'bg-white/80 border-[#E5D5B8]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D35400]">
                      {m.mode === 'online' ? 'Worldwide Live Video' : 'Mohali · Chandigarh · Pan-India'}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#641E16] mt-1">{m.title}</h3>
                    <p className="text-xs text-[#6B5E54] mt-0.5">{m.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode(m.mode)}
                    className={`w-full sm:w-auto min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg shrink-0 ${
                      active
                        ? 'bg-[#641E16] text-white'
                        : 'border border-[#D4C3A8] text-[#641E16] hover:border-[#D35400]'
                    }`}
                  >
                    {active ? 'Selected Mode' : 'Select Mode'}
                  </button>
                </div>
                <ul className="space-y-2 text-sm text-[#4B3F36]">
                  {m.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#D35400] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Catalog of Vedic Hawans & Yagyas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
              Shastric Fire Ceremonies · Pure Samidha &amp; Cow Ghee
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
              Complete Vedic Hawan Services ({mode === 'online' ? 'Online Dakshina' : 'Offline Dakshina'})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {hawanAdmin.isAdmin && (
              <button
                type="button"
                onClick={hawanAdmin.openCreate}
                className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#D35400] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Add Hawan Service</span>
              </button>
            )}
            <div className="flex flex-wrap sm:flex-nowrap w-full sm:w-auto rounded-lg border border-[#D4C3A8] p-1 bg-white gap-1">
              <button
                type="button"
                onClick={() => setMode('online')}
                className={`flex-1 sm:flex-none justify-center min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  mode === 'online' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36]'
                }`}
              >
                Online Pricing
              </button>
              <button
                type="button"
                onClick={() => setMode('offline')}
                className={`flex-1 sm:flex-none justify-center min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  mode === 'offline' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36]'
                }`}
              >
                Offline Pricing
              </button>
            </div>
          </div>
        </div>

        {hawanAdmin.displayedPackages.length === 0 ? (
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#4B3F36]">No Vedic Hawan services are listed yet.</p>
            {hawanAdmin.isAdmin && (
              <button
                type="button"
                onClick={hawanAdmin.openCreate}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Add First Hawan Service</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hawanAdmin.displayedPackages.map((pkg) => {
              const price = mode === 'online' ? pkg.onlinePriceInr : pkg.offlinePriceInr;
              const isHidden = pkg.isActive === false;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between space-y-5 border ${
                    isHidden
                      ? 'bg-[#FFFDF7] border-dashed border-[#D4C3A8] opacity-85'
                      : 'bg-white border-[#E5D5B8]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#D35400]">
                      {pkg.duration} · {pkg.sanskritFocus}
                      {isHidden ? ' · Hidden' : ''}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#641E16]">{pkg.title}</h3>
                    <p className="text-sm text-[#4B3F36] leading-relaxed">{pkg.traditionalPurpose}</p>
                    <div className="pt-2 border-t border-[#F2E6D0] space-y-1.5 text-xs text-[#6B5E54]">
                      <div className="font-semibold text-[#641E16]">Samidha &amp; Samagri Highlights:</div>
                      {pkg.samidhaAndSamagri.map((line) => (
                        <div key={line}>• {line}</div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="pt-4 border-t border-[#F2E6D0] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-lg font-bold text-[#641E16] tabular-nums">
                          ₹{price.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-[#6B5E54]">
                          {mode === 'online' ? 'Live Video Sankalpa' : 'Mohali / Chandigarh On-Site'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectAndScroll(pkg.id)}
                        className="min-h-[40px] px-4 py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Select &amp; Book
                      </button>
                    </div>

                    {hawanAdmin.isAdmin && (
                      <HawanCardAdminControls
                        pkg={pkg}
                        isBusy={hawanAdmin.busyId === pkg.id}
                        isConfirmingDelete={hawanAdmin.confirmDeleteId === pkg.id}
                        onEdit={() => hawanAdmin.openEdit(pkg)}
                        onToggleActive={() => void hawanAdmin.handleToggleActive(pkg)}
                        onRequestDelete={() => hawanAdmin.setConfirmDeleteId(pkg.id)}
                        onConfirmDelete={() => void hawanAdmin.handleDelete(pkg)}
                        onCancelDelete={() => hawanAdmin.setConfirmDeleteId(null)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. 5-Phase Vedic Vidhi & Live Streaming Setup */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#E5D5B8] aspect-[4/3] bg-[#29231F]">
          <img
            src="/src/assets/images/online_offline_hawan_1797386978627.jpg"
            alt="Vedic Pandit conducting a live online Hawan ceremony beside a glowing copper Havan Kund and camera stream"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
              Step-by-Step Shastric Procedure
            </p>
            <h2 className="font-display text-3xl font-bold text-[#641E16] mt-1">
              How Every Hawan Moves from Sankalpa to Purnahuti
            </h2>
          </div>
          <div className="space-y-3">
            {HAWAN_VIDHI_STEPS.map((st) => (
              <div key={st.step} className="bg-white border border-[#E5D5B8] rounded-xl p-4 flex gap-4">
                <div className="font-mono text-sm font-bold text-[#D35400] shrink-0 pt-0.5">{st.step}</div>
                <div>
                  <h3 className="font-semibold text-sm text-[#641E16]">{st.title}</h3>
                  <p className="text-xs text-[#4B3F36] mt-1 leading-relaxed">{st.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SEO Knowledge & Regional Service Coverage */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-3 text-sm text-[#4B3F36] leading-relaxed">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
              Vedic Hawan in Mohali, Chandigarh &amp; Online Across the Globe
            </h2>
            <p>
              In Vedic Jyotish, Karma Kanda complements chart analysis: while your <strong>Janam Kundli</strong> reveals planetary strengths and active Vimshottari Dasha periods, sacred Agni (Yagya) offers nine prescribed Samidha botanicals—Ark, Palash, Khadira, Apamarga, Peepal, Udumbar, Shami, Durva, and Kusha—into pure cow ghee flames.
            </p>
            <p>
              Our consultation desk led by <strong>Ms. Bala</strong> and <strong>Mr. Rajesh Kaushik</strong> aligns every online and offline Hawan with astronomical Panchang timing computed locally for your city via Swiss Ephemeris. Families across Mohali (SAS Nagar), Chandigarh, Panchkula, Zirakpur, Kharar, and NRI households worldwide rely on transparent Samagri sourcing and unhurried Vedic chanting.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#641E16]">
              Integrate Your Kundli Before Performing Yagya
            </h3>
            <p className="text-sm text-[#4B3F36] leading-relaxed">
              Unsure whether you need a Navagraha Shanti Hawan, Maha Mrityunjaya Yagya, Vastu Shanti Hawan, or Maa Baglamukhi Anushthan? Generate your free birth chart first or consult directly with our astrologers.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/kundli')}
                className="px-4 py-2.5 bg-[#641E16] text-white text-xs font-semibold rounded-lg"
              >
                Generate Free Kundli
              </button>
              <button
                type="button"
                onClick={() => navigate('/astrologers')}
                className="px-4 py-2.5 border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
              >
                Consult Ms. Bala &amp; Mr. Rajesh Kaushik
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-4 py-2.5 border border-[#D4C3A8] text-[#641E16] text-xs font-semibold rounded-lg"
              >
                Browse Samagri &amp; Yantras
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive Sankalpa Booking Desk */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <HawanBookingDesk
          category="vedic_hawan"
          packages={hawanAdmin.activePackages.length > 0 ? hawanAdmin.activePackages : hawanAdmin.displayedPackages}
          selectedRitualId={selectedRitualId}
          onSelectRitualId={setSelectedRitualId}
          mode={mode}
          onModeChange={setMode}
          accentTone="vedic"
        />
      </section>

      {/* 7. FAQ Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D35400]">
            Frequently Asked Questions
          </p>
          <h2 className="font-display text-3xl font-bold text-[#641E16] mt-1">
            Online &amp; Offline Vedic Hawan Guide
          </h2>
        </div>
        <FaqAccordion items={VEDIC_HAWAN_FAQS} />
      </section>

      <HawanPackageEditorModal
        open={hawanAdmin.editorOpen}
        serviceType="vedic_hawan"
        accentTone="vedic"
        initialPackage={hawanAdmin.editingPackage}
        onClose={() => hawanAdmin.setEditorOpen(false)}
        onSaved={hawanAdmin.handleSaved}
        notify={hawanAdmin.notify}
      />
    </div>
  );
};

export const BaglamukhiHawanPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { settings, baglamukhiHawanPackages } = useApp();
  const [mode, setMode] = useState<'online' | 'offline'>('online');
  const [selectedRitualId, setSelectedRitualId] = useState(baglamukhiHawanPackages[0]?.id || 'bagla_11k');
  const baglamukhiAdmin = useHawanCatalogWithAdmin('baglamukhi_hawan', baglamukhiHawanPackages);

  useEffect(() => {
    const fallbackList =
      baglamukhiAdmin.activePackages.length > 0
        ? baglamukhiAdmin.activePackages
        : baglamukhiAdmin.displayedPackages;
    if (fallbackList.length > 0 && !fallbackList.some((p) => p.id === selectedRitualId)) {
      setSelectedRitualId(fallbackList[0].id);
    }
  }, [baglamukhiAdmin.activePackages, baglamukhiAdmin.displayedPackages, selectedRitualId]);

  const selectAndScroll = (ritualId: string) => {
    setSelectedRitualId(ritualId);
    document.getElementById('hawan-booking-desk')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. Maa Baglamukhi Pitambara Fire & Shatkon Orbit Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B1707] via-[#541D0E] to-[#241308] text-[#FFF9EF] border-b border-[#854D0E]">
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              'radial-gradient(circle at 74% 48%, rgba(250, 204, 21, 0.32), transparent 56%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="order-2 lg:order-1 lg:col-span-6 space-y-5">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.08] tracking-tight text-[#FFF9EF]">
              Maa Baglamukhi Hawan &amp; Pitambara Stambhana Anushthan
            </h1>
            <p className="text-base sm:text-lg text-[#FEF3C7] max-w-xl leading-relaxed">
              Rooted in the ancient Siddha Peeth tradition of Shri Maa Baglamukhi Mandir, Bankhandi (Kangra, Himachal Pradesh), our Vedic Pandits perform authentic Pitambara Hawans with Haridra, Peela Sarso, and pure cow ghee—live online via two-way video Sankalpa or offline across {settings.serviceArea}.
            </p>
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 sm:gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => document.getElementById('hawan-booking-desk')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#D97706] hover:bg-[#F59E0B] text-[#1E140E] font-bold rounded-lg transition-colors"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Book Baglamukhi Hawan</span>
              </button>
              <a
                href={`tel:${settings.contactPhone}`}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-[#FFF9EF] border border-[#FACC15]/45 font-semibold rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FACC15] shrink-0" />
                <span>Consult Desk: {settings.contactPhone}</span>
              </a>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6 flex items-center justify-center">
            <HawanFlameOrbitVisual variant="baglamukhi" />
          </div>
        </div>
      </section>

      {/* 2. Authentic Shri Maa Baglamukhi Temple, Bankhandi (Kangra, Himachal Pradesh) Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-7 overflow-hidden rounded-2xl border border-[#E5D5B8] bg-[#29231F] aspect-[4/3]">
              <img
                src="/src/assets/images/baglamukhi_temple_bankhandi_havan.jpg"
                alt="Original Maa Baglamukhi Temple Courtyard and Yellow-Roofed Havan Kund Mandap at Bankhandi, Kangra, Himachal Pradesh"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-5 overflow-hidden rounded-2xl border border-[#E5D5B8] bg-[#29231F] aspect-square sm:aspect-[4/3]">
              <img
                src="/src/assets/images/baglamukhi_bankhandi_main_murti.jpg"
                alt="Original Main Murti of Maa Baglamukhi Pitambara Devi at Bankhandi Temple, Kangra, Himachal Pradesh"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              Siddha Peeth · Bankhandi, Kangra, Himachal Pradesh
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16]">
              Shri Maa Baglamukhi Mandir, Bankhandi (Himachal Pradesh)
            </h2>
            <p className="text-sm text-[#4B3F36] leading-relaxed">
              Nestled in the Kangra valley on the Chandigarh–Dehra–Kangra corridor, <strong>Maa Baglamukhi Temple at Bankhandi</strong> stands alongside Datia and Nalkheda as one of India’s three most revered Pitambara Siddha Peethas. Inside its ancient Himachali stone Garbhagriha, the radiant three-eyed Murti of Maa Baglamukhi sits upon a silver lion throne draped in sacred yellow Pitambara Vastra.
            </p>
            <p className="text-sm text-[#4B3F36] leading-relaxed">
              Just outside the sanctum lies the iconic yellow-roofed <strong>Bankhandi Havan Kund Mandap</strong>, where devotees dressed in yellow garments offer whole turmeric (<em>Haridra</em>), yellow mustard (<em>Peela Sarso</em>), and pure cow ghee during day and night Anushthans for clarity in legal disputes, fierce competition, and Saturn–Mars–Rahu planetary afflictions.
            </p>
          </div>
        </div>

        {/* Satya Yuga, Pandava Heritage, Main Murti & Temple Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BAGLAMUKHI_TEMPLE_HERITAGE.map((sec) => (
            <div key={sec.title} className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B45309]">{sec.eyebrow}</div>
              <h3 className="font-display text-2xl font-bold text-[#641E16]">{sec.title}</h3>
              <p className="text-sm text-[#4B3F36] leading-relaxed">{sec.detail}</p>
            </div>
          ))}
        </div>

        {/* Original Bankhandi Himachal Pradesh Darshan & Havan Gallery */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              Authentic Temple Darshan · Bankhandi, Himachal Pradesh
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16] mt-1">
              Original Main Murti, Stone Sanctum &amp; Temple Havan Kund
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BAGLAMUKHI_BANKHANDI_GALLERY.map((photo) => (
              <figure
                key={photo.src}
                className="bg-white border border-[#E5D5B8] rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#29231F] overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="p-4 space-y-1">
                  <div className="font-display text-lg font-bold text-[#641E16] leading-snug">{photo.title}</div>
                  <p className="text-xs text-[#4B3F36] leading-relaxed">{photo.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="text-[11px] text-[#6B5E54]">
            Photographs depict Shri Mata Baglamukhi Mandir, Bankhandi (Kangra, Himachal Pradesh) via Wikimedia Commons open-license archives.
          </p>
        </div>

        {/* Pitambara Special Samagri Pillars */}
        <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              Sacred Pitambara Ahuti Materials
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16] mt-1">
              Authentic Baglamukhi Hawan Samagri &amp; Yellow Offerings
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PITAMBARA_SAMAGRI_PILLARS.map((item) => (
              <div key={item.item} className="p-4 rounded-xl bg-[#FFFDF7] border border-[#E5D5B8] space-y-1.5">
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <div className="font-semibold text-sm text-[#641E16]">{item.item}</div>
                <p className="text-xs text-[#4B3F36] leading-relaxed">{item.significance}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Baglamukhi Anushthan Tiers (Online & Offline) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              11,000 · 36,000 · 1.25 Lakh Mantra Sankalpa
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#641E16] mt-1">
              Maa Baglamukhi Hawan &amp; Anushthan Packages ({mode === 'online' ? 'Online Live' : 'Offline On-Site'})
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {baglamukhiAdmin.isAdmin && (
              <button
                type="button"
                onClick={baglamukhiAdmin.openCreate}
                className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#B45309] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Add Anushthan Service</span>
              </button>
            )}
            <div className="flex flex-wrap sm:flex-nowrap w-full sm:w-auto rounded-lg border border-[#D4C3A8] p-1 bg-white gap-1">
              <button
                type="button"
                onClick={() => setMode('online')}
                className={`flex-1 sm:flex-none justify-center min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  mode === 'online' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36]'
                }`}
              >
                Online Live Video
              </button>
              <button
                type="button"
                onClick={() => setMode('offline')}
                className={`flex-1 sm:flex-none justify-center min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  mode === 'offline' ? 'bg-[#641E16] text-white' : 'text-[#4B3F36]'
                }`}
              >
                Offline On-Site Pandit
              </button>
            </div>
          </div>
        </div>

        {baglamukhiAdmin.displayedPackages.length === 0 ? (
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#4B3F36]">No Maa Baglamukhi Anushthan packages are listed yet.</p>
            {baglamukhiAdmin.isAdmin && (
              <button
                type="button"
                onClick={baglamukhiAdmin.openCreate}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 bg-[#B45309] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Add First Anushthan Package</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {baglamukhiAdmin.displayedPackages.map((pkg) => {
              const price = mode === 'online' ? pkg.onlinePriceInr : pkg.offlinePriceInr;
              const isHidden = pkg.isActive === false;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 border ${
                    isHidden
                      ? 'bg-[#FFFDF7] border-dashed border-[#D4C3A8] opacity-85'
                      : 'bg-white border-[#E5D5B8]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#B45309]">
                      {pkg.duration} · {pkg.sanskritFocus}
                      {isHidden ? ' · Hidden' : ''}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#641E16]">{pkg.title}</h3>
                    <p className="text-sm text-[#4B3F36] leading-relaxed">{pkg.traditionalPurpose}</p>
                    <div className="pt-2 border-t border-[#F2E6D0] space-y-1.5 text-xs text-[#6B5E54]">
                      <div className="font-semibold text-[#641E16]">Included Vidhi &amp; Samagri:</div>
                      {pkg.samidhaAndSamagri.map((line) => (
                        <div key={line}>• {line}</div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="pt-4 border-t border-[#F2E6D0] flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                      <div>
                        <div className="font-mono text-xl font-bold text-[#641E16] tabular-nums">
                          ₹{price.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-[#6B5E54]">
                          Ideal Timing: {pkg.idealMuhurta}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectAndScroll(pkg.id)}
                        className="min-h-[40px] px-4 py-2.5 bg-[#B45309] hover:bg-[#641E16] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Select Anushthan
                      </button>
                    </div>

                    {baglamukhiAdmin.isAdmin && (
                      <HawanCardAdminControls
                        pkg={pkg}
                        isBusy={baglamukhiAdmin.busyId === pkg.id}
                        isConfirmingDelete={baglamukhiAdmin.confirmDeleteId === pkg.id}
                        onEdit={() => baglamukhiAdmin.openEdit(pkg)}
                        onToggleActive={() => void baglamukhiAdmin.handleToggleActive(pkg)}
                        onRequestDelete={() => baglamukhiAdmin.setConfirmDeleteId(pkg.id)}
                        onConfirmDelete={() => void baglamukhiAdmin.handleDelete(pkg)}
                        onCancelDelete={() => baglamukhiAdmin.setConfirmDeleteId(null)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Online vs Offline + Kundli Protection Cross-Check */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#E5D5B8] aspect-[4/3] bg-[#29231F]">
          <img
            src="/src/assets/images/baglamukhi_murti_pitambara_darshan.jpg"
            alt="Original Maa Baglamukhi Murti Darshan dressed in golden Pitambara silk at Bankhandi, Himachal Pradesh"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
              Online Worldwide · Offline Mohali, Chandigarh &amp; Punjab
            </p>
            <h2 className="font-display text-3xl font-bold text-[#641E16] mt-1">
              Sankalpa Confidentiality &amp; Planetary Alignment
            </h2>
          </div>
          <p className="text-sm text-[#4B3F36] leading-relaxed">
            Every Maa Baglamukhi Hawan begins with a private consultation option with <strong>Ms. Bala</strong> or <strong>Mr. Rajesh Kaushik</strong> to inspect the 6th, 8th, and 12th houses, Mars/Rahu transits, and Dasha timing in your birth chart. For online devotees, your live video stream remains strictly private and unrecorded unless requested, and blessed Pitambara Yantra/Bhasma is packed cleanly for courier delivery.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4B3F36]">
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#641E16]">
                <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                <span>Private Live Video Sankalpa</span>
              </div>
              <p>Join live for Sankalpa, Baglamukhi Kavach, Haridra Ahuti, and Coconut Purnahuti from any country.</p>
            </div>
            <div className="bg-white border border-[#E5D5B8] rounded-xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[#641E16]">
                <MapPin className="w-4 h-4 text-[#D97706]" />
                <span>Offline On-Site Pitambara Mandap</span>
              </div>
              <p>Performed at your residence or chosen quiet sanctuary in Mohali, Chandigarh, Panchkula, and Punjab.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/hawan')}
              className="text-xs font-semibold text-[#641E16] hover:underline inline-flex items-center gap-1"
            >
              <span>View All Vedic &amp; Navagraha Hawans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/kundli')}
              className="text-xs font-semibold text-[#B45309] hover:underline inline-flex items-center gap-1"
            >
              <span>Check Active Dasha in Free Kundli</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Interactive Sankalpa Booking Desk */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <HawanBookingDesk
          category="baglamukhi_hawan"
          packages={baglamukhiAdmin.activePackages.length > 0 ? baglamukhiAdmin.activePackages : baglamukhiAdmin.displayedPackages}
          selectedRitualId={selectedRitualId}
          onSelectRitualId={setSelectedRitualId}
          mode={mode}
          onModeChange={setMode}
          accentTone="baglamukhi"
        />
      </section>

      {/* 6. Maa Baglamukhi SEO FAQ Accordion */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B45309]">
            Questions &amp; Shastric Guidelines
          </p>
          <h2 className="font-display text-3xl font-bold text-[#641E16] mt-1">
            Maa Baglamukhi Hawan &amp; Pitambara Puja FAQ
          </h2>
        </div>
        <FaqAccordion items={BAGLAMUKHI_HAWAN_FAQS} />
      </section>

      <HawanPackageEditorModal
        open={baglamukhiAdmin.editorOpen}
        serviceType="baglamukhi_hawan"
        accentTone="baglamukhi"
        initialPackage={baglamukhiAdmin.editingPackage}
        onClose={() => baglamukhiAdmin.setEditorOpen(false)}
        onSaved={baglamukhiAdmin.handleSaved}
        notify={baglamukhiAdmin.notify}
      />
    </div>
  );
};
