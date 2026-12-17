import React, { useState } from 'react';
import { Check, Copy, Download, Share2, Sparkles } from 'lucide-react';
import type { HoroscopePeriodKey } from '../astrology/horoscope';
import { useApp } from '../contexts/AppContext';

interface HoroscopeShareBarProps {
  signKey: string;
  sanskritName: string;
  englishName: string;
  rashiPath: string;
  period?: HoroscopePeriodKey;
  periodLabel?: string;
  dateWindow?: string;
  keyTransitSummary?: string;
  generalText: string;
  luckyColor?: string;
  favorabilityScore?: number;
  compact?: boolean;
}

export const HoroscopeShareBar: React.FC<HoroscopeShareBarProps> = ({
  signKey,
  sanskritName,
  englishName,
  rashiPath,
  period = 'daily',
  periodLabel = 'Today',
  dateWindow = '',
  keyTransitSummary = '',
  generalText,
  luckyColor = '',
  favorabilityScore,
  compact = false,
}) => {
  const { settings } = useApp();
  const [copied, setCopied] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);
  const [showGraphicPreview, setShowGraphicPreview] = useState(!compact);

  const rawDomain = (settings.domain || 'dashamarg.com').replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const shareOrigin = `https://${rawDomain}`;
  const sharePath = period === 'daily' ? rashiPath : `${rashiPath}?period=${encodeURIComponent(period)}`;
  const shareUrl = `${shareOrigin}${sharePath}`;

  const ogPngUrl = `/api/og/horoscope.png?sign=${encodeURIComponent(signKey)}&period=${encodeURIComponent(period)}`;
  const ogSvgUrl = `/api/og/horoscope.svg?sign=${encodeURIComponent(signKey)}&period=${encodeURIComponent(period)}`;

  const headline = `${sanskritName} (${englishName}) ${periodLabel} Rashifal${dateWindow ? ` — ${dateWindow}` : ''}`;
  const snippet = generalText.length > 140 ? `${generalText.slice(0, 137).trim()}…` : generalText;
  const shareTextLines = [
    `✨ ${headline}`,
    keyTransitSummary ? `🪐 ${keyTransitSummary}` : '',
    typeof favorabilityScore === 'number' ? `📊 Gochara Alignment: ${favorabilityScore}/100` : '',
    luckyColor ? `🎨 Lucky Colors: ${luckyColor}` : '',
    snippet,
    `🔮 Read full horoscope & remedies:`,
  ].filter(Boolean);
  const shareText = shareTextLines.join('\n');

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${headline}${keyTransitSummary ? ` · ${keyTransitSummary}` : ''}\n${snippet}`,
  )}&url=${encodeURIComponent(shareUrl)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || !navigator.share) {
      await handleCopyLink();
      return;
    }
    setSharingNative(true);
    try {
      const resp = await fetch(ogPngUrl);
      if (resp.ok) {
        const blob = await resp.blob();
        const file = new File([blob], `dashamarg-${signKey.toLowerCase()}-${period}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: headline,
            text: shareText,
            url: shareUrl,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: headline,
        text: shareText,
        url: shareUrl,
      });
    } catch {
      // User dismissed native share dialog
    } finally {
      setSharingNative(false);
    }
  };

  const downloadFileName = `dashamarg-${signKey.toLowerCase()}-${period}-rashifal.png`;

  return (
    <div className={compact ? 'pt-4 border-t border-[#F2E6D0] space-y-3' : 'bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-5'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D35400]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Share {sanskritName} ({periodLabel}) Graphic Card</span>
          </div>
          <p className="text-xs text-[#6B5E54]">
            Shares link with live 1200×630 custom Rashifal preview card on WhatsApp, X, Facebook, LinkedIn &amp; Telegram ({rawDomain}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {compact && (
            <button
              type="button"
              onClick={() => setShowGraphicPreview((v) => !v)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D4C3A8] text-[#641E16] hover:border-[#D35400] transition-colors"
            >
              {showGraphicPreview ? 'Hide Graphic Preview' : 'Preview Share Card'}
            </button>
          )}
          <a
            href={ogPngUrl}
            download={downloadFileName}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FFF6E5] border border-[#E5D5B8] text-[#641E16] hover:border-[#D35400] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG Card</span>
          </a>
        </div>
      </div>

      {/* Custom Graphics Preview Card */}
      {showGraphicPreview && (
        <div className="rounded-xl overflow-hidden border border-[#E5D5B8] bg-[#211915] shadow-sm">
          <div className="aspect-[1200/630] w-full overflow-hidden">
            <img
              src={ogSvgUrl}
              alt={`${sanskritName} (${englishName}) ${periodLabel} Rashifal Custom Graphic Preview`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="px-4 py-2 bg-[#FFFDF9] border-t border-[#E5D5B8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5E54]">
            <span className="font-mono truncate">{shareUrl}</span>
            <span>OpenGraph &amp; Twitter Summary Large Image (1200×630 PNG)</span>
          </div>
        </div>
      )}

      {/* Social Share Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${sanskritName} ${periodLabel} horoscope on WhatsApp`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1F7A3E] hover:bg-[#176130] text-white transition-colors"
        >
          <span>WhatsApp</span>
        </a>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${sanskritName} ${periodLabel} horoscope on X`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1D1B19] hover:bg-black text-white transition-colors"
        >
          <span>Share on X</span>
        </a>
        <a
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${sanskritName} ${periodLabel} horoscope on Facebook`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1877F2] hover:bg-[#1160C9] text-white transition-colors"
        >
          <span>Facebook</span>
        </a>
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${sanskritName} ${periodLabel} horoscope on LinkedIn`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0A66C2] hover:bg-[#084F96] text-white transition-colors"
        >
          <span>LinkedIn</span>
        </a>
        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${sanskritName} ${periodLabel} horoscope on Telegram`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0088CC] hover:bg-[#006DA3] text-white transition-colors"
        >
          <span>Telegram</span>
        </a>
        <button
          type="button"
          onClick={handleNativeShare}
          disabled={sharingNative}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#641E16] hover:bg-[#D35400] text-white transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{sharingNative ? 'Preparing Card...' : 'Share Card Image'}</span>
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#D4C3A8] bg-white hover:border-[#D35400] text-[#4B3F36] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#1F7A3E]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied!' : 'Copy Link'}</span>
        </button>
      </div>
    </div>
  );
};
