import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type {
  FreeServiceFaq,
  FreeServiceRelatedLink,
  FreeServiceSeoSectionData,
  FreeServiceTableRow,
} from '../data/freeServicesSeo';

interface FreeServiceSeoSectionProps {
  title: string;
  subtitle: string;
  sections: FreeServiceSeoSectionData[];
  tableTitle: string;
  tableColumns: [string, string, string];
  tableRows: FreeServiceTableRow[];
  faqHeading?: string;
  faqs: FreeServiceFaq[];
  relatedLinks: FreeServiceRelatedLink[];
  navigate?: (path: string) => void;
}

export const FreeServiceSeoSection: React.FC<FreeServiceSeoSectionProps> = ({
  title,
  subtitle,
  sections,
  tableTitle,
  tableColumns,
  tableRows,
  faqHeading,
  faqs,
  relatedLinks,
  navigate,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [expandAll, setExpandAll] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    if (navigate) {
      e.preventDefault();
      navigate(path);
    }
  };

  return (
    <section className="pt-8 mt-10 border-t border-[#E5D5B8] space-y-10" aria-label={title}>
      {/* Editorial Intro */}
      <div className="max-w-3xl space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16] text-balance">
          {title}
        </h2>
        <p className="text-sm sm:text-[15px] text-[#4B3F36] leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Multi-Section Guide Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec) => (
          <article
            key={sec.heading}
            className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-3"
          >
            <h3 className="font-display text-xl font-bold text-[#641E16] leading-snug">
              {sec.heading}
            </h3>
            <div className="space-y-2.5 text-sm text-[#4B3F36] leading-relaxed">
              {sec.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="pt-1 space-y-1.5 text-xs sm:text-sm text-[#29231F] list-disc list-inside">
                {sec.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {/* Structured Reference Table */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4 overflow-x-auto">
        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#641E16]">{tableTitle}</h3>
        <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
          <thead>
            <tr className="border-b border-[#E8DAC3] text-[#6B5E54]">
              <th className="py-2.5 pr-4 font-semibold">{tableColumns[0]}</th>
              <th className="py-2.5 pr-4 font-semibold">{tableColumns[1]}</th>
              <th className="py-2.5 font-semibold">{tableColumns[2]}</th>
            </tr>
          </thead>
          <tbody>
            {tableRows.map((row, idx) => (
              <tr key={idx} className="border-b border-[#F5EBDC] last:border-none">
                <td className="py-3 pr-4 font-semibold text-[#641E16] align-top">{row.col1}</td>
                <td className="py-3 pr-4 text-[#29231F] align-top whitespace-nowrap">{row.col2}</td>
                <td className="py-3 text-[#4B3F36] align-top leading-relaxed">{row.col3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Frequently Asked Questions Accordion (all answers stay in DOM for crawler indexability) */}
      <div className="bg-white border border-[#E5D5B8] rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#641E16]">
            {faqHeading || 'Frequently Asked Questions'}
          </h3>
          <button
            type="button"
            onClick={() => setExpandAll((v) => !v)}
            className="text-xs font-semibold text-[#D35400] hover:underline whitespace-nowrap"
          >
            {expandAll ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
        <div className="divide-y divide-[#F0E3CC]">
          {faqs.map((faq, idx) => {
            const isOpen = expandAll || openFaq === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;
            return (
              <div key={faq.question} className="py-3 first:pt-1 last:pb-1">
                <button
                  id={btnId}
                  type="button"
                  onClick={() => {
                    setExpandAll(false);
                    setOpenFaq(openFaq === idx && !expandAll ? null : idx);
                  }}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-4 text-left py-1.5 min-h-[44px]"
                >
                  <span className="font-semibold text-sm sm:text-[15px] text-[#29231F]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#D35400] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="pt-2 pb-1 text-xs sm:text-sm text-[#4B3F36] leading-relaxed max-w-3xl"
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Clean Internal Cross-Links */}
      <div className="space-y-3">
        <h3 className="font-display text-xl font-bold text-[#641E16]">
          Explore Related Vedic Astrology &amp; Guidance Tools
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {relatedLinks.map((link) => (
            <a
              key={link.path}
              href={link.path}
              onClick={(e) => handleLinkClick(e, link.path)}
              className="group bg-white border border-[#E5D5B8] hover:border-[#D35400] rounded-xl p-4 flex flex-col justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#641E16] group-hover:text-[#D35400] transition-colors">
                  {link.label}
                </div>
                <div className="text-xs text-[#6B5E54] mt-0.5">{link.subtitle}</div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#D35400]">
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
