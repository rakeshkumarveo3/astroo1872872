import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { authFetch } from '../lib/authClient';
import type {
  ConsultationPackageItem,
  QuestionPackageItem,
  SpiritualServiceItem,
} from '../data/catalog';
import type { HawanRitualPackage } from '../data/hawanCatalog';

export type ManagedServiceType =
  | 'consultation'
  | 'spiritual'
  | 'question'
  | 'vedic_hawan'
  | 'baglamukhi_hawan';

interface AdminServicesManagerProps {
  consultationPackages: ConsultationPackageItem[];
  spiritualServices: SpiritualServiceItem[];
  questionPackages: QuestionPackageItem[];
  vedicHawanPackages: HawanRitualPackage[];
  baglamukhiHawanPackages: HawanRitualPackage[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

const CHANNEL_OPTIONS: Array<{ id: 'video' | 'voice' | 'phone' | 'in_person'; label: string }> = [
  { id: 'video', label: 'Video Call' },
  { id: 'voice', label: 'Online Voice' },
  { id: 'phone', label: 'Phone Desk' },
  { id: 'in_person', label: 'In-Person' },
];

const SPIRITUAL_CATEGORIES = [
  'Vastu Shastra',
  'Muhurta',
  'Naming & Akshara',
  'Gemstone & Remedies',
  'Puja & Rituals',
  'Custom Consultation',
];

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const AdminServicesManager: React.FC<AdminServicesManagerProps> = ({
  consultationPackages,
  spiritualServices,
  questionPackages,
  vedicHawanPackages,
  baglamukhiHawanPackages,
  onRefresh,
  notify,
}) => {
  const [serviceType, setServiceType] = useState<ManagedServiceType>('consultation');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Unified Create Form State
  const [createForm, setCreateForm] = useState({
    title: '',
    subtitle: '',
    category: 'Vastu Shastra',
    code: '',
    durationMinutes: 45,
    duration: '60 mins',
    sla: 'Written reply within 24 hours',
    questionCount: 1,
    priceInr: 1499,
    originalPriceInr: '',
    onlinePriceInr: 5100,
    offlinePriceInr: 8500,
    deliveryMode: 'Video, Voice, Phone or In-Person',
    ctaLabel: 'Inquire',
    sanskritFocus: '',
    idealMuhurta: '',
    description: '',
    highlightsText: '',
    channels: ['video', 'voice', 'phone', 'in_person'] as Array<'video' | 'voice' | 'phone' | 'in_person'>,
    isFeatured: false,
    isActive: true,
  });

  // Inline Edit Form State
  const [editForm, setEditForm] = useState({
    title: '',
    subtitle: '',
    category: 'Vastu Shastra',
    durationMinutes: 30,
    duration: '',
    sla: '',
    questionCount: 1,
    priceInr: 0,
    originalPriceInr: '',
    onlinePriceInr: 0,
    offlinePriceInr: 0,
    deliveryMode: '',
    ctaLabel: 'Inquire',
    sanskritFocus: '',
    idealMuhurta: '',
    description: '',
    highlightsText: '',
    channels: ['video', 'voice', 'phone', 'in_person'] as Array<'video' | 'voice' | 'phone' | 'in_person'>,
    isFeatured: false,
    isActive: true,
  });

  const switchTab = (next: ManagedServiceType) => {
    setServiceType(next);
    setEditingId(null);
    setConfirmDeleteId(null);
    setSearch('');
    setCreateForm((prev) => ({
      ...prev,
      title: '',
      subtitle: '',
      code: '',
      description: '',
      highlightsText: '',
      sanskritFocus: '',
      idealMuhurta: '',
      originalPriceInr: '',
      deliveryMode:
        next === 'consultation'
          ? 'Video, Voice, Phone or In-Person'
          : next === 'spiritual'
          ? 'Online Worldwide & On-Site'
          : prev.deliveryMode,
    }));
  };

  const toggleCreateChannel = (ch: 'video' | 'voice' | 'phone' | 'in_person') => {
    setCreateForm((prev) => {
      const exists = prev.channels.includes(ch);
      const next = exists ? prev.channels.filter((c) => c !== ch) : [...prev.channels, ch];
      return { ...prev, channels: next.length > 0 ? next : [ch] };
    });
  };

  const toggleEditChannel = (ch: 'video' | 'voice' | 'phone' | 'in_person') => {
    setEditForm((prev) => {
      const exists = prev.channels.includes(ch);
      const next = exists ? prev.channels.filter((c) => c !== ch) : [...prev.channels, ch];
      return { ...prev, channels: next.length > 0 ? next : [ch] };
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let payload: Record<string, unknown> = { serviceType };
      const highlights = linesToArray(createForm.highlightsText);

      if (serviceType === 'consultation') {
        payload = {
          serviceType,
          title: createForm.title.trim(),
          subtitle: createForm.subtitle.trim() || undefined,
          durationMinutes: Number(createForm.durationMinutes),
          priceInr: Number(createForm.priceInr),
          originalPriceInr: createForm.originalPriceInr ? Number(createForm.originalPriceInr) : undefined,
          deliveryMode: createForm.deliveryMode.trim(),
          channels: createForm.channels,
          description: createForm.description.trim(),
          highlights,
          isFeatured: createForm.isFeatured,
          isActive: createForm.isActive,
        };
      } else if (serviceType === 'spiritual') {
        payload = {
          serviceType,
          title: createForm.title.trim(),
          category: createForm.category.trim(),
          priceInr: Number(createForm.priceInr),
          originalPriceInr: createForm.originalPriceInr ? Number(createForm.originalPriceInr) : undefined,
          duration: createForm.duration.trim(),
          deliveryMode: createForm.deliveryMode.trim(),
          ctaLabel: createForm.ctaLabel.trim() || 'Inquire',
          description: createForm.description.trim(),
          highlights,
          isFeatured: createForm.isFeatured,
          isActive: createForm.isActive,
        };
      } else if (serviceType === 'question') {
        payload = {
          serviceType,
          code: createForm.code.trim() || undefined,
          title: createForm.title.trim(),
          sla: createForm.sla.trim(),
          questionCount: Number(createForm.questionCount),
          priceInr: Number(createForm.priceInr),
          originalPriceInr: createForm.originalPriceInr ? Number(createForm.originalPriceInr) : undefined,
          description: createForm.description.trim(),
          highlights,
          isFeatured: createForm.isFeatured,
          isActive: createForm.isActive,
        };
      } else {
        payload = {
          serviceType,
          title: createForm.title.trim(),
          duration: createForm.duration.trim(),
          sanskritFocus: createForm.sanskritFocus.trim(),
          traditionalPurpose: createForm.description.trim(),
          samidhaAndSamagri: highlights.length > 0 ? highlights : ['Pure A2 cow ghee & traditional Vedic Samidha'],
          onlinePriceInr: Number(createForm.onlinePriceInr),
          offlinePriceInr: Number(createForm.offlinePriceInr),
          idealMuhurta: createForm.idealMuhurta.trim(),
          isFeatured: createForm.isFeatured,
          isActive: createForm.isActive,
        };
      }

      const res = await authFetch('/api/admin/services', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add service.');

      setCreateForm((prev) => ({
        ...prev,
        title: '',
        subtitle: '',
        code: '',
        originalPriceInr: '',
        sanskritFocus: '',
        idealMuhurta: '',
        description: '',
        highlightsText: '',
        isFeatured: false,
      }));
      await onRefresh();
      notify(`Service "${data.item?.title}" created and published.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Service creation failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const beginEditConsultation = (item: ConsultationPackageItem) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      subtitle: item.subtitle || '',
      category: 'Consultation',
      durationMinutes: item.durationMinutes,
      duration: '',
      sla: '',
      questionCount: 1,
      priceInr: item.priceInr,
      originalPriceInr: item.originalPriceInr ? String(item.originalPriceInr) : '',
      onlinePriceInr: 0,
      offlinePriceInr: 0,
      deliveryMode: item.deliveryMode || 'Video, Voice, Phone or In-Person',
      ctaLabel: 'Book Now',
      sanskritFocus: '',
      idealMuhurta: '',
      description: item.description,
      highlightsText: (item.highlights ?? []).join('\n'),
      channels: item.channels && item.channels.length > 0 ? item.channels : ['video', 'voice', 'phone', 'in_person'],
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
    });
  };

  const beginEditSpiritual = (item: SpiritualServiceItem) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      subtitle: '',
      category: item.category || 'Vastu Shastra',
      durationMinutes: 30,
      duration: item.duration,
      sla: '',
      questionCount: 1,
      priceInr: item.priceInr,
      originalPriceInr: item.originalPriceInr ? String(item.originalPriceInr) : '',
      onlinePriceInr: 0,
      offlinePriceInr: 0,
      deliveryMode: item.deliveryMode || 'Online & On-Site',
      ctaLabel: item.ctaLabel || 'Inquire',
      sanskritFocus: '',
      idealMuhurta: '',
      description: item.description,
      highlightsText: (item.highlights ?? []).join('\n'),
      channels: ['video', 'voice', 'phone', 'in_person'],
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
    });
  };

  const beginEditQuestion = (item: QuestionPackageItem) => {
    setConfirmDeleteId(null);
    setEditingId(item.code);
    setEditForm({
      title: item.title,
      subtitle: '',
      category: 'Paid Question',
      durationMinutes: 30,
      duration: '',
      sla: item.sla,
      questionCount: item.questionCount ?? 1,
      priceInr: item.priceInr,
      originalPriceInr: item.originalPriceInr ? String(item.originalPriceInr) : '',
      onlinePriceInr: 0,
      offlinePriceInr: 0,
      deliveryMode: 'Written Astrologer Reply',
      ctaLabel: 'Ask Question',
      sanskritFocus: '',
      idealMuhurta: '',
      description: item.description,
      highlightsText: (item.highlights ?? []).join('\n'),
      channels: ['video', 'voice', 'phone', 'in_person'],
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
    });
  };

  const beginEditHawan = (item: HawanRitualPackage) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      subtitle: '',
      category: 'Hawan',
      durationMinutes: 120,
      duration: item.duration,
      sla: '',
      questionCount: 1,
      priceInr: item.onlinePriceInr,
      originalPriceInr: '',
      onlinePriceInr: item.onlinePriceInr,
      offlinePriceInr: item.offlinePriceInr,
      deliveryMode: 'Online Live Video + Offline On-Site',
      ctaLabel: 'Book Sankalpa',
      sanskritFocus: item.sanskritFocus,
      idealMuhurta: item.idealMuhurta,
      description: item.traditionalPurpose,
      highlightsText: (item.samidhaAndSamagri ?? []).join('\n'),
      channels: ['video', 'in_person'],
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== false,
    });
  };

  const handleSaveEdit = async (targetId: string) => {
    setSaving(true);
    try {
      let payload: Record<string, unknown> = {};
      const highlights = linesToArray(editForm.highlightsText);

      if (serviceType === 'consultation') {
        payload = {
          title: editForm.title.trim(),
          subtitle: editForm.subtitle.trim(),
          durationMinutes: Number(editForm.durationMinutes),
          priceInr: Number(editForm.priceInr),
          originalPriceInr: editForm.originalPriceInr ? Number(editForm.originalPriceInr) : null,
          deliveryMode: editForm.deliveryMode.trim(),
          channels: editForm.channels,
          description: editForm.description.trim(),
          highlights,
          isFeatured: editForm.isFeatured,
          isActive: editForm.isActive,
        };
      } else if (serviceType === 'spiritual') {
        payload = {
          title: editForm.title.trim(),
          category: editForm.category.trim(),
          priceInr: Number(editForm.priceInr),
          originalPriceInr: editForm.originalPriceInr ? Number(editForm.originalPriceInr) : null,
          duration: editForm.duration.trim(),
          deliveryMode: editForm.deliveryMode.trim(),
          ctaLabel: editForm.ctaLabel.trim() || 'Inquire',
          description: editForm.description.trim(),
          highlights,
          isFeatured: editForm.isFeatured,
          isActive: editForm.isActive,
        };
      } else if (serviceType === 'question') {
        payload = {
          title: editForm.title.trim(),
          sla: editForm.sla.trim(),
          questionCount: Number(editForm.questionCount),
          priceInr: Number(editForm.priceInr),
          originalPriceInr: editForm.originalPriceInr ? Number(editForm.originalPriceInr) : null,
          description: editForm.description.trim(),
          highlights,
          isFeatured: editForm.isFeatured,
          isActive: editForm.isActive,
        };
      } else {
        payload = {
          title: editForm.title.trim(),
          duration: editForm.duration.trim(),
          sanskritFocus: editForm.sanskritFocus.trim(),
          traditionalPurpose: editForm.description.trim(),
          samidhaAndSamagri: highlights.length > 0 ? highlights : ['Pure cow ghee & Samidha'],
          onlinePriceInr: Number(editForm.onlinePriceInr),
          offlinePriceInr: Number(editForm.offlinePriceInr),
          idealMuhurta: editForm.idealMuhurta.trim(),
          isFeatured: editForm.isFeatured,
          isActive: editForm.isActive,
        };
      }

      const res = await authFetch(`/api/admin/services/${serviceType}/${encodeURIComponent(targetId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update service.');

      setEditingId(null);
      await onRefresh();
      notify(`Saved changes for "${data.item?.title || targetId}".`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Service update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (targetId: string, nextActive: boolean, label: string) => {
    try {
      const res = await authFetch(`/api/admin/services/${serviceType}/${encodeURIComponent(targetId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Visibility update failed.');
      await onRefresh();
      notify(`"${label}" is now ${nextActive ? 'active on storefront' : 'hidden'}.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Visibility update failed.', 'error');
    }
  };

  const handleDelete = async (targetId: string, label: string) => {
    try {
      const res = await authFetch(`/api/admin/services/${serviceType}/${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setConfirmDeleteId(null);
      if (editingId === targetId) setEditingId(null);
      await onRefresh();
      notify(`Deleted "${label}".`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const q = search.trim().toLowerCase();

  const filteredConsultations = useMemo(
    () =>
      consultationPackages.filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          (c.subtitle || '').toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q),
      ),
    [consultationPackages, q],
  );

  const filteredSpiritual = useMemo(
    () =>
      spiritualServices.filter(
        (s) =>
          !q ||
          s.title.toLowerCase().includes(q) ||
          (s.category || '').toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q),
      ),
    [spiritualServices, q],
  );

  const filteredQuestions = useMemo(
    () =>
      questionPackages.filter(
        (qp) =>
          !q ||
          qp.title.toLowerCase().includes(q) ||
          qp.code.toLowerCase().includes(q) ||
          qp.description.toLowerCase().includes(q),
      ),
    [questionPackages, q],
  );

  const filteredHawans = useMemo(() => {
    const src = serviceType === 'baglamukhi_hawan' ? baglamukhiHawanPackages : vedicHawanPackages;
    return src.filter(
      (h) =>
        !q ||
        h.title.toLowerCase().includes(q) ||
        h.sanskritFocus.toLowerCase().includes(q) ||
        h.traditionalPurpose.toLowerCase().includes(q),
    );
  }, [serviceType, vedicHawanPackages, baglamukhiHawanPackages, q]);

  const tabMeta: Array<{ id: ManagedServiceType; label: string; count: number }> = [
    { id: 'consultation', label: 'Scheduled Consultations', count: consultationPackages.length },
    { id: 'spiritual', label: 'Spiritual & Vastu Services', count: spiritualServices.length },
    { id: 'question', label: 'Paid Question Packages', count: questionPackages.length },
    { id: 'vedic_hawan', label: 'Vedic Hawan Packages', count: vedicHawanPackages.length },
    { id: 'baglamukhi_hawan', label: 'Baglamukhi Hawan Packages', count: baglamukhiHawanPackages.length },
  ];

  const isHawan = serviceType === 'vedic_hawan' || serviceType === 'baglamukhi_hawan';

  return (
    <div className="space-y-6">
      {/* Sub-Tabs & Search */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tabMeta.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                serviceType === t.id
                  ? 'bg-[#D35400] text-white'
                  : 'bg-[#FFF9EF] border border-[#E5D5B8] text-[#4B3F36] hover:border-[#641E16]'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-[#6B5E54] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter services..."
            className="w-full pl-8 pr-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ADD NEW SERVICE FORM */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-4 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#D35400]" />
            <h2 className="font-display text-2xl font-bold text-[#641E16]">
              {serviceType === 'consultation'
                ? 'Add Consultation Package'
                : serviceType === 'spiritual'
                ? 'Add Spiritual / Vastu Service'
                : serviceType === 'question'
                ? 'Add Paid Question Package'
                : serviceType === 'baglamukhi_hawan'
                ? 'Add Baglamukhi Hawan Package'
                : 'Add Vedic Hawan Package'}
            </h2>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Service Title *</label>
            <input
              type="text"
              required
              value={createForm.title}
              onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
              placeholder={
                serviceType === 'consultation'
                  ? 'e.g. 45-Minute Career & Dasha Strategy'
                  : serviceType === 'spiritual'
                  ? 'e.g. Commercial Office & Factory Vastu Audit'
                  : serviceType === 'question'
                  ? 'e.g. Complete Annual Varshaphal (4 Questions)'
                  : 'e.g. Rudra Abhishek & Chandra Shanti Hawan'
              }
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
          </div>

          {serviceType === 'consultation' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">
                  Subtitle / Badge (Optional)
                </label>
                <input
                  type="text"
                  value={createForm.subtitle}
                  onChange={(e) => setCreateForm((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="e.g. Recommended for Career & Relocation"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Duration (min)*</label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    required
                    value={createForm.durationMinutes}
                    onChange={(e) => setCreateForm((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Price (₹)*</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={createForm.priceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Original MRP (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={createForm.originalPriceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                    placeholder="Optional"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Delivery Mode Label</label>
                <input
                  type="text"
                  value={createForm.deliveryMode}
                  onChange={(e) => setCreateForm((p) => ({ ...p, deliveryMode: e.target.value }))}
                  placeholder="Video, Voice, Phone or In-Person"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Allowed Channels</label>
                <div className="flex flex-wrap gap-2">
                  {CHANNEL_OPTIONS.map((ch) => (
                    <label key={ch.id} className="inline-flex items-center gap-1.5 text-xs text-[#4B3F36] bg-[#FAF4E8] px-2.5 py-1 rounded border border-[#E5D5B8]">
                      <input
                        type="checkbox"
                        checked={createForm.channels.includes(ch.id)}
                        onChange={() => toggleCreateChannel(ch.id)}
                      />
                      <span>{ch.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {serviceType === 'spiritual' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Category *</label>
                  <select
                    value={createForm.category}
                    onChange={(e) => setCreateForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg bg-white"
                  >
                    {SPIRITUAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Duration / SLA *</label>
                  <input
                    type="text"
                    required
                    value={createForm.duration}
                    onChange={(e) => setCreateForm((p) => ({ ...p, duration: e.target.value }))}
                    placeholder="e.g. 60–90 mins"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Price (₹)*</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={createForm.priceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Original MRP (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={createForm.originalPriceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                    placeholder="Optional"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Button Label</label>
                  <input
                    type="text"
                    value={createForm.ctaLabel}
                    onChange={(e) => setCreateForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                    placeholder="Inquire"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Delivery Mode</label>
                <input
                  type="text"
                  value={createForm.deliveryMode}
                  onChange={(e) => setCreateForm((p) => ({ ...p, deliveryMode: e.target.value }))}
                  placeholder="e.g. Online Floor Plan + On-Site Tricity"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
            </>
          )}

          {serviceType === 'question' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Package Code</label>
                  <input
                    type="text"
                    value={createForm.code}
                    onChange={(e) => setCreateForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    placeholder="Auto or e.g. Q_ANNUAL"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Question Count</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={createForm.questionCount}
                    onChange={(e) => setCreateForm((p) => ({ ...p, questionCount: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">SLA / Turnaround *</label>
                <input
                  type="text"
                  required
                  value={createForm.sla}
                  onChange={(e) => setCreateForm((p) => ({ ...p, sla: e.target.value }))}
                  placeholder="e.g. Written reply within 24 hours"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Price (₹)*</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={createForm.priceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Original MRP (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={createForm.originalPriceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                    placeholder="Optional"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
            </>
          )}

          {isHawan && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    value={createForm.duration}
                    onChange={(e) => setCreateForm((p) => ({ ...p, duration: e.target.value }))}
                    placeholder="3 Hours"
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Online ₹ *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={createForm.onlinePriceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, onlinePriceInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Offline ₹ *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={createForm.offlinePriceInr}
                    onChange={(e) => setCreateForm((p) => ({ ...p, offlinePriceInr: Number(e.target.value) }))}
                    className="w-full px-2.5 py-2 text-xs border border-[#D4C3A8] rounded-lg font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Sanskrit Mantra Focus *</label>
                <input
                  type="text"
                  required
                  value={createForm.sanskritFocus}
                  onChange={(e) => setCreateForm((p) => ({ ...p, sanskritFocus: e.target.value }))}
                  placeholder="e.g. Navagraha Vaidik Mantras (108 Ahutis × 9)"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">Ideal Muhurta *</label>
                <input
                  type="text"
                  required
                  value={createForm.idealMuhurta}
                  onChange={(e) => setCreateForm((p) => ({ ...p, idealMuhurta: e.target.value }))}
                  placeholder="e.g. Somavara, Pradosh or Abhijit Muhurta"
                  className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">
              {isHawan ? 'Traditional Purpose / Full Description *' : 'Full Service Description *'}
            </label>
            <textarea
              required
              rows={3}
              value={createForm.description}
              onChange={(e) => setCreateForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Explain what this service covers, Jyotish/Vastu deliverables, and who should book it..."
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#6B5E54] mb-1">
              {isHawan ? 'Samidha & Samagri Included (One per line)' : 'Included Highlights / Deliverables (One per line)'}
            </label>
            <textarea
              rows={3}
              value={createForm.highlightsText}
              onChange={(e) => setCreateForm((p) => ({ ...p, highlightsText: e.target.value }))}
              placeholder={'D1 & D9 Navamsa review\nVimshottari Dasha timeline\nPractical remedy notes'}
              className="w-full px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
            />
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="inline-flex items-center gap-2 font-semibold text-[#641E16]">
              <input
                type="checkbox"
                checked={createForm.isFeatured}
                onChange={(e) => setCreateForm((p) => ({ ...p, isFeatured: e.target.checked }))}
              />
              <span>Featured Badge</span>
            </label>
            <label className="inline-flex items-center gap-2 font-semibold text-[#1E6B3A]">
              <input
                type="checkbox"
                checked={createForm.isActive}
                onChange={(e) => setCreateForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              <span>Active Immediately</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-[#641E16] hover:bg-[#D35400] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            {saving ? 'Saving...' : 'Add Service & Publish'}
          </button>
        </form>

        {/* EXISTING SERVICES LIST + FULL DETAIL EDITOR */}
        <div className="lg:col-span-7 space-y-3">
          {serviceType === 'consultation' &&
            filteredConsultations.map((pkg) => {
              const isEditing = editingId === pkg.id;
              return (
                <div key={pkg.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  {!isEditing ? (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-lg font-bold text-[#641E16]">{pkg.title}</span>
                            {pkg.isFeatured && (
                              <span className="px-2 py-0.5 rounded bg-[#FFF4E5] text-[#D35400] text-[10px] font-semibold inline-flex items-center gap-1">
                                <Star className="w-3 h-3" /> Popular
                              </span>
                            )}
                          </div>
                          {pkg.subtitle && <div className="text-[#D35400] font-semibold">{pkg.subtitle}</div>}
                          <div className="text-[#6B5E54] flex flex-wrap gap-3">
                            <span className="font-mono font-bold text-[#641E16]">₹{pkg.priceInr}</span>
                            {pkg.originalPriceInr && (
                              <span className="line-through text-[#8D7F73] font-mono">₹{pkg.originalPriceInr}</span>
                            )}
                            <span>{pkg.durationMinutes} mins</span>
                            {pkg.deliveryMode && <span>· {pkg.deliveryMode}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => beginEditConsultation(pkg)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FFF4E5] text-[#641E16] hover:bg-[#D35400] hover:text-white rounded-lg font-semibold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(pkg.id, pkg.isActive === false, pkg.title)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold ${
                              pkg.isActive !== false ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                            }`}
                          >
                            {pkg.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{pkg.isActive !== false ? 'Active' : 'Hidden'}</span>
                          </button>
                          {confirmDeleteId === pkg.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(pkg.id, pkg.title)}
                                className="px-2.5 py-1.5 bg-[#922B21] text-white rounded-lg font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 bg-[#FAF4E8] text-[#4B3F36] rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(pkg.id)}
                              className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                              aria-label={`Delete ${pkg.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[#4B3F36] leading-relaxed">{pkg.description}</p>
                      {pkg.highlights && pkg.highlights.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[#6B5E54] pt-1 border-t border-[#F2E6D0]">
                          {pkg.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#D35400] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <div className="space-y-3 bg-[#FFFDF9] p-3 rounded-xl border border-[#D4C3A8]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#641E16]">Editing Consultation Package</span>
                        <button type="button" onClick={() => setEditingId(null)} className="text-[#6B5E54] hover:text-[#641E16]">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Title</label>
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Subtitle / Badge</label>
                          <input
                            type="text"
                            value={editForm.subtitle}
                            onChange={(e) => setEditForm((p) => ({ ...p, subtitle: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Duration (min)</label>
                          <input
                            type="number"
                            min={5}
                            value={editForm.durationMinutes}
                            onChange={(e) => setEditForm((p) => ({ ...p, durationMinutes: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Price (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.priceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Original MRP (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.originalPriceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                            placeholder="None"
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Delivery Mode</label>
                        <input
                          type="text"
                          value={editForm.deliveryMode}
                          onChange={(e) => setEditForm((p) => ({ ...p, deliveryMode: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {CHANNEL_OPTIONS.map((ch) => (
                          <label key={ch.id} className="inline-flex items-center gap-1.5 text-xs bg-white px-2 py-1 rounded border border-[#E5D5B8]">
                            <input
                              type="checkbox"
                              checked={editForm.channels.includes(ch.id)}
                              onChange={() => toggleEditChannel(ch.id)}
                            />
                            <span>{ch.label}</span>
                          </label>
                        ))}
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Description</label>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Highlights (one per line)</label>
                        <textarea
                          rows={3}
                          value={editForm.highlightsText}
                          onChange={(e) => setEditForm((p) => ({ ...p, highlightsText: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#641E16]">
                            <input
                              type="checkbox"
                              checked={editForm.isFeatured}
                              onChange={(e) => setEditForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                            />
                            <span>Featured</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#1E6B3A]">
                            <input
                              type="checkbox"
                              checked={editForm.isActive}
                              onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                            />
                            <span>Active</span>
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 border border-[#D4C3A8] rounded-lg text-[#4B3F36] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveEdit(pkg.id)}
                            className="px-4 py-1.5 bg-[#D35400] text-white rounded-lg font-semibold"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          {serviceType === 'spiritual' &&
            filteredSpiritual.map((srv) => {
              const isEditing = editingId === srv.id;
              return (
                <div key={srv.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  {!isEditing ? (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#D35400]" />
                            <span className="font-display text-lg font-bold text-[#641E16]">{srv.title}</span>
                            <span className="px-2 py-0.5 rounded bg-[#FAF4E8] border border-[#E5D5B8] text-[10px] font-semibold text-[#641E16]">
                              {srv.category || 'Spiritual Service'}
                            </span>
                            {srv.isFeatured && (
                              <span className="px-2 py-0.5 rounded bg-[#FFF4E5] text-[#D35400] text-[10px] font-semibold">
                                Featured
                              </span>
                            )}
                          </div>
                          <div className="text-[#6B5E54] flex flex-wrap gap-3">
                            <span className="font-mono font-bold text-[#641E16]">₹{srv.priceInr}</span>
                            {srv.originalPriceInr && (
                              <span className="line-through text-[#8D7F73] font-mono">₹{srv.originalPriceInr}</span>
                            )}
                            <span>{srv.duration}</span>
                            {srv.deliveryMode && <span>· {srv.deliveryMode}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => beginEditSpiritual(srv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FFF4E5] text-[#641E16] hover:bg-[#D35400] hover:text-white rounded-lg font-semibold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(srv.id, srv.isActive === false, srv.title)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold ${
                              srv.isActive !== false ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                            }`}
                          >
                            {srv.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{srv.isActive !== false ? 'Active' : 'Hidden'}</span>
                          </button>
                          {confirmDeleteId === srv.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(srv.id, srv.title)}
                                className="px-2.5 py-1.5 bg-[#922B21] text-white rounded-lg font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 bg-[#FAF4E8] text-[#4B3F36] rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(srv.id)}
                              className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                              aria-label={`Delete ${srv.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[#4B3F36] leading-relaxed">{srv.description}</p>
                      {srv.highlights && srv.highlights.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[#6B5E54] pt-1 border-t border-[#F2E6D0]">
                          {srv.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#D35400] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <div className="space-y-3 bg-[#FFFDF9] p-3 rounded-xl border border-[#D4C3A8]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#641E16]">Editing Spiritual / Vastu Service</span>
                        <button type="button" onClick={() => setEditingId(null)} className="text-[#6B5E54] hover:text-[#641E16]">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Title</label>
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Category</label>
                          <select
                            value={SPIRITUAL_CATEGORIES.includes(editForm.category) ? editForm.category : 'Custom Consultation'}
                            onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg bg-white"
                          >
                            {SPIRITUAL_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Price (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.priceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Original MRP (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.originalPriceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                            placeholder="None"
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Duration / Turnaround</label>
                          <input
                            type="text"
                            value={editForm.duration}
                            onChange={(e) => setEditForm((p) => ({ ...p, duration: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Button Label</label>
                          <input
                            type="text"
                            value={editForm.ctaLabel}
                            onChange={(e) => setEditForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Delivery Mode</label>
                        <input
                          type="text"
                          value={editForm.deliveryMode}
                          onChange={(e) => setEditForm((p) => ({ ...p, deliveryMode: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Description</label>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Deliverables / Highlights (one per line)</label>
                        <textarea
                          rows={3}
                          value={editForm.highlightsText}
                          onChange={(e) => setEditForm((p) => ({ ...p, highlightsText: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#641E16]">
                            <input
                              type="checkbox"
                              checked={editForm.isFeatured}
                              onChange={(e) => setEditForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                            />
                            <span>Featured</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#1E6B3A]">
                            <input
                              type="checkbox"
                              checked={editForm.isActive}
                              onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                            />
                            <span>Active</span>
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 border border-[#D4C3A8] rounded-lg text-[#4B3F36] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveEdit(srv.id)}
                            className="px-4 py-1.5 bg-[#D35400] text-white rounded-lg font-semibold"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          {serviceType === 'question' &&
            filteredQuestions.map((qp) => {
              const isEditing = editingId === qp.code;
              return (
                <div key={qp.code} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  {!isEditing ? (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FAF4E8] border border-[#E5D5B8] text-[#641E16]">
                              {qp.code}
                            </span>
                            <span className="font-display text-lg font-bold text-[#641E16]">{qp.title}</span>
                          </div>
                          <div className="text-[#6B5E54] flex flex-wrap gap-3">
                            <span className="font-mono font-bold text-[#641E16]">₹{qp.priceInr}</span>
                            {qp.originalPriceInr && (
                              <span className="line-through text-[#8D7F73] font-mono">₹{qp.originalPriceInr}</span>
                            )}
                            <span>{qp.questionCount ?? 1} question(s)</span>
                            <span>· {qp.sla}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => beginEditQuestion(qp)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FFF4E5] text-[#641E16] hover:bg-[#D35400] hover:text-white rounded-lg font-semibold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(qp.code, qp.isActive === false, qp.title)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold ${
                              qp.isActive !== false ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                            }`}
                          >
                            {qp.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{qp.isActive !== false ? 'Active' : 'Hidden'}</span>
                          </button>
                          {confirmDeleteId === qp.code ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(qp.code, qp.title)}
                                className="px-2.5 py-1.5 bg-[#922B21] text-white rounded-lg font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 bg-[#FAF4E8] text-[#4B3F36] rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(qp.code)}
                              className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                              aria-label={`Delete ${qp.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[#4B3F36] leading-relaxed">{qp.description}</p>
                      {qp.highlights && qp.highlights.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[#6B5E54] pt-1 border-t border-[#F2E6D0]">
                          {qp.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#D35400] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <div className="space-y-3 bg-[#FFFDF9] p-3 rounded-xl border border-[#D4C3A8]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#641E16]">Editing Question Package ({qp.code})</span>
                        <button type="button" onClick={() => setEditingId(null)} className="text-[#6B5E54] hover:text-[#641E16]">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Title</label>
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">SLA / Turnaround</label>
                          <input
                            type="text"
                            value={editForm.sla}
                            onChange={(e) => setEditForm((p) => ({ ...p, sla: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Questions</label>
                          <input
                            type="number"
                            min={1}
                            value={editForm.questionCount}
                            onChange={(e) => setEditForm((p) => ({ ...p, questionCount: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Price (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.priceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, priceInr: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Original MRP (₹)</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.originalPriceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, originalPriceInr: e.target.value }))}
                            placeholder="None"
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Description</label>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Highlights (one per line)</label>
                        <textarea
                          rows={3}
                          value={editForm.highlightsText}
                          onChange={(e) => setEditForm((p) => ({ ...p, highlightsText: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-1.5 font-semibold text-[#1E6B3A]">
                          <input
                            type="checkbox"
                            checked={editForm.isActive}
                            onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                          />
                          <span>Active</span>
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 border border-[#D4C3A8] rounded-lg text-[#4B3F36] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveEdit(qp.code)}
                            className="px-4 py-1.5 bg-[#D35400] text-white rounded-lg font-semibold"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          {isHawan &&
            filteredHawans.map((hp) => {
              const isEditing = editingId === hp.id;
              return (
                <div key={hp.id} className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs">
                  {!isEditing ? (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="font-display text-lg font-bold text-[#641E16]">{hp.title}</div>
                          <div className="text-[#D35400] font-semibold">
                            {hp.duration} · {hp.sanskritFocus}
                          </div>
                          <div className="text-[#6B5E54] flex flex-wrap gap-3">
                            <span className="font-mono font-bold text-[#641E16]">Online ₹{hp.onlinePriceInr}</span>
                            <span className="font-mono font-bold text-[#641E16]">Offline ₹{hp.offlinePriceInr}</span>
                            <span>· {hp.idealMuhurta}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => beginEditHawan(hp)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#FFF4E5] text-[#641E16] hover:bg-[#D35400] hover:text-white rounded-lg font-semibold"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(hp.id, hp.isActive === false, hp.title)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold ${
                              hp.isActive !== false ? 'bg-[#E9F7EF] text-[#1E6B3A]' : 'bg-[#FAF4E8] text-[#6B5E54]'
                            }`}
                          >
                            {hp.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                            <span>{hp.isActive !== false ? 'Active' : 'Hidden'}</span>
                          </button>
                          {confirmDeleteId === hp.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(hp.id, hp.title)}
                                className="px-2.5 py-1.5 bg-[#922B21] text-white rounded-lg font-semibold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 bg-[#FAF4E8] text-[#4B3F36] rounded-lg"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(hp.id)}
                              className="p-1.5 text-[#922B21] hover:bg-[#FDECEA] rounded-lg"
                              aria-label={`Delete ${hp.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[#4B3F36] leading-relaxed">{hp.traditionalPurpose}</p>
                    </>
                  ) : (
                    <div className="space-y-3 bg-[#FFFDF9] p-3 rounded-xl border border-[#D4C3A8]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#641E16]">Editing Hawan Package</span>
                        <button type="button" onClick={() => setEditingId(null)} className="text-[#6B5E54] hover:text-[#641E16]">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Title</label>
                        <input
                          type="text"
                          value={editForm.title}
                          onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Duration</label>
                          <input
                            type="text"
                            value={editForm.duration}
                            onChange={(e) => setEditForm((p) => ({ ...p, duration: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Online ₹</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.onlinePriceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, onlinePriceInr: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Offline ₹</label>
                          <input
                            type="number"
                            min={0}
                            value={editForm.offlinePriceInr}
                            onChange={(e) => setEditForm((p) => ({ ...p, offlinePriceInr: Number(e.target.value) }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg font-mono"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Sanskrit Focus</label>
                          <input
                            type="text"
                            value={editForm.sanskritFocus}
                            onChange={(e) => setEditForm((p) => ({ ...p, sanskritFocus: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#6B5E54] block mb-0.5">Ideal Muhurta</label>
                          <input
                            type="text"
                            value={editForm.idealMuhurta}
                            onChange={(e) => setEditForm((p) => ({ ...p, idealMuhurta: e.target.value }))}
                            className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Traditional Purpose</label>
                        <textarea
                          rows={2}
                          value={editForm.description}
                          onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-[#6B5E54] block mb-0.5">Samidha & Samagri (one per line)</label>
                        <textarea
                          rows={3}
                          value={editForm.highlightsText}
                          onChange={(e) => setEditForm((p) => ({ ...p, highlightsText: e.target.value }))}
                          className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded-lg"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center gap-1.5 font-semibold text-[#1E6B3A]">
                          <input
                            type="checkbox"
                            checked={editForm.isActive}
                            onChange={(e) => setEditForm((p) => ({ ...p, isActive: e.target.checked }))}
                          />
                          <span>Active</span>
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 border border-[#D4C3A8] rounded-lg text-[#4B3F36] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSaveEdit(hp.id)}
                            className="px-4 py-1.5 bg-[#D35400] text-white rounded-lg font-semibold"
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};
