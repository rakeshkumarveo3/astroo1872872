import React, { useEffect, useState } from 'react';
import { Flame, Save, X } from 'lucide-react';
import { authFetch } from '../lib/authClient';
import type { HawanRitualPackage } from '../data/hawanCatalog';

export interface HawanPackageEditorModalProps {
  open: boolean;
  serviceType: 'vedic_hawan' | 'baglamukhi_hawan';
  accentTone?: 'vedic' | 'baglamukhi';
  initialPackage: HawanRitualPackage | null;
  onClose: () => void;
  onSaved: (item: HawanRitualPackage, mode: 'create' | 'edit') => Promise<void> | void;
  notify: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export const HawanPackageEditorModal: React.FC<HawanPackageEditorModalProps> = ({
  open,
  serviceType,
  accentTone = 'vedic',
  initialPackage,
  onClose,
  onSaved,
  notify,
}) => {
  const isEditing = Boolean(initialPackage);
  const isBaglamukhi = accentTone === 'baglamukhi' || serviceType === 'baglamukhi_hawan';

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('2.5 Hours');
  const [onlinePriceInr, setOnlinePriceInr] = useState('5100');
  const [offlinePriceInr, setOfflinePriceInr] = useState('8500');
  const [sanskritFocus, setSanskritFocus] = useState('');
  const [idealMuhurta, setIdealMuhurta] = useState('');
  const [traditionalPurpose, setTraditionalPurpose] = useState('');
  const [samagriText, setSamagriText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (initialPackage) {
      setTitle(initialPackage.title);
      setDuration(initialPackage.duration);
      setOnlinePriceInr(String(initialPackage.onlinePriceInr));
      setOfflinePriceInr(String(initialPackage.offlinePriceInr));
      setSanskritFocus(initialPackage.sanskritFocus);
      setIdealMuhurta(initialPackage.idealMuhurta);
      setTraditionalPurpose(initialPackage.traditionalPurpose);
      setSamagriText((initialPackage.samidhaAndSamagri ?? []).join('\n'));
      setIsFeatured(Boolean(initialPackage.isFeatured));
      setIsActive(initialPackage.isActive !== false);
    } else {
      setTitle('');
      setDuration(isBaglamukhi ? '3 Hours' : '2.5 Hours');
      setOnlinePriceInr(isBaglamukhi ? '11000' : '5100');
      setOfflinePriceInr(isBaglamukhi ? '18000' : '8500');
      setSanskritFocus(
        isBaglamukhi
          ? 'Om Hleem Baglamukhi Mantra Ahuti'
          : 'Vedic Sukta & Navagraha Ahuti Sankalpa'
      );
      setIdealMuhurta(
        isBaglamukhi
          ? 'Brihaspativara (Thursday), Ashtami, or Chaturdashi'
          : 'Morning Abhijit or Shubh Nakshatra Muhurta'
      );
      setTraditionalPurpose('');
      setSamagriText(
        isBaglamukhi
          ? 'Whole Haridra (turmeric), Peela Sarso (yellow mustard) & Pitambara Vastra\nPure A2 cow ghee & sacred coconut Purnahuti'
          : 'Prescribed Vedic Samidha woods & pure A2 cow ghee\nCopper Kalash, Ashtagandha, black & white til, and Purnahuti samagri'
      );
      setIsFeatured(false);
      setIsActive(true);
    }
  }, [open, initialPackage, isBaglamukhi]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDuration = duration.trim();
    const trimmedFocus = sanskritFocus.trim();
    const trimmedMuhurta = idealMuhurta.trim();
    const trimmedPurpose = traditionalPurpose.trim();
    const samagriItems = linesToArray(samagriText);
    const parsedOnline = Math.round(Number(onlinePriceInr));
    const parsedOffline = Math.round(Number(offlinePriceInr));

    if (trimmedTitle.length < 2) {
      setFormError('Service title must be at least 2 characters.');
      return;
    }
    if (trimmedDuration.length < 2) {
      setFormError('Duration must be at least 2 characters.');
      return;
    }
    if (trimmedFocus.length < 2) {
      setFormError('Sanskrit mantra focus must be at least 2 characters.');
      return;
    }
    if (trimmedMuhurta.length < 2) {
      setFormError('Ideal Muhurta must be at least 2 characters.');
      return;
    }
    if (trimmedPurpose.length < 5) {
      setFormError('Traditional purpose must be at least 5 characters.');
      return;
    }
    if (!Number.isFinite(parsedOnline) || parsedOnline < 0 || parsedOnline > 500000) {
      setFormError('Online Dakshina must be between ₹0 and ₹5,00,000.');
      return;
    }
    if (!Number.isFinite(parsedOffline) || parsedOffline < 0 || parsedOffline > 500000) {
      setFormError('Offline Dakshina must be between ₹0 and ₹5,00,000.');
      return;
    }

    const samidhaAndSamagri =
      samagriItems.length > 0
        ? samagriItems
        : ['Pure A2 cow ghee & traditional Vedic Samidha'];

    setSaving(true);
    try {
      const endpoint = initialPackage
        ? `/api/admin/services/${serviceType}/${encodeURIComponent(initialPackage.id)}`
        : '/api/admin/services';
      const method = initialPackage ? 'PATCH' : 'POST';

      const payload: Record<string, unknown> = {
        title: trimmedTitle,
        duration: trimmedDuration,
        sanskritFocus: trimmedFocus,
        traditionalPurpose: trimmedPurpose,
        samidhaAndSamagri,
        onlinePriceInr: parsedOnline,
        offlinePriceInr: parsedOffline,
        idealMuhurta: trimmedMuhurta,
        isFeatured,
        isActive,
      };
      if (!initialPackage) {
        payload.serviceType = serviceType;
      }

      const res = await authFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save Hawan service.');
      }

      const savedItem = data.item as HawanRitualPackage;
      await onSaved(savedItem, isEditing ? 'edit' : 'create');
      notify(
        isEditing
          ? `Updated "${savedItem.title}".`
          : `Added "${savedItem.title}" to catalog.`,
        'success'
      );
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save Hawan service.';
      setFormError(message);
      notify(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hawan-admin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-[#FFF9EF] border border-[#D4C3A8] rounded-2xl shadow-2xl">
        <div className="sticky top-0 z-10 bg-[#FFF9EF] border-b border-[#E5D5B8] px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#D35400]">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isBaglamukhi ? 'Maa Baglamukhi Anushthan Manager' : 'Vedic Hawan Service Manager'}
              </span>
            </div>
            <h3
              id="hawan-admin-modal-title"
              className="font-display text-2xl font-bold text-[#641E16] mt-0.5 truncate"
            >
              {isEditing ? `Edit: ${initialPackage?.title}` : 'Add New Hawan Service'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close service editor"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-[#D4C3A8] bg-white text-[#641E16] hover:bg-[#FFF4E5] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Service Title *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={180}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isBaglamukhi
                    ? 'e.g. Baglamukhi 21,000 Mantra Pitambara Anushthan'
                    : 'e.g. Gayatri Maha Yagya & Buddhi Shuddhi Hawan'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Duration *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 2.5 Hours or 3 Days"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Ideal Muhurta *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={200}
                value={idealMuhurta}
                onChange={(e) => setIdealMuhurta(e.target.value)}
                placeholder="e.g. Morning Abhijit or Thursday"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Online Dakshina (₹ INR) *
              </label>
              <input
                type="number"
                required
                min={0}
                max={500000}
                step={1}
                value={onlinePriceInr}
                onChange={(e) => setOnlinePriceInr(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Offline Dakshina (₹ INR) *
              </label>
              <input
                type="number"
                required
                min={0}
                max={500000}
                step={1}
                value={offlinePriceInr}
                onChange={(e) => setOfflinePriceInr(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Sanskrit Mantra Focus *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={240}
                value={sanskritFocus}
                onChange={(e) => setSanskritFocus(e.target.value)}
                placeholder="e.g. Navagraha Vaidik Mantras (108 Ahutis × 9)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Traditional Purpose &amp; Benefits *
              </label>
              <textarea
                required
                minLength={5}
                maxLength={2000}
                rows={3}
                value={traditionalPurpose}
                onChange={(e) => setTraditionalPurpose(e.target.value)}
                placeholder="Describe the astrological and spiritual purpose of this Hawan..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5E54] mb-1">
                Samidha &amp; Samagri Highlights (one bullet per line)
              </label>
              <textarea
                rows={3}
                value={samagriText}
                onChange={(e) => setSamagriText(e.target.value)}
                placeholder={'Pure A2 cow ghee & sacred Samidha woods\nCopper Kalash, Ashtagandha & coconut Purnahuti'}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4C3A8] rounded-lg text-[#29231F] focus:outline-none focus:border-[#D35400]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B3F36] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 accent-[#D35400]"
              />
              <span>Visible on storefront</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B3F36] cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#D35400]"
              />
              <span>Mark as featured ritual</span>
            </label>
          </div>

          <div className="pt-3 border-t border-[#E5D5B8] flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 border border-[#D4C3A8] bg-white hover:bg-[#FFF4E5] text-[#641E16] text-xs font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 ${
                isBaglamukhi ? 'bg-[#B45309] hover:bg-[#641E16]' : 'bg-[#641E16] hover:bg-[#D35400]'
              }`}
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Service'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
