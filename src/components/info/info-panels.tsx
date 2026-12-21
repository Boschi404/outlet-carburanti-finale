"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Clock, CreditCard, FileText, Warehouse, ChevronDown, ArrowRight } from "lucide-react";

export interface InfoPanelData {
  id: string;
  title: string;
  icon: "clock" | "card" | "file" | "warehouse";
  lines: string[];
  boxClass: string;
  iconClass: string;
  faqs?: Array<{ q: string; a: string }>;
  link?: { href: string; label: string };
}

const ICONS = { clock: Clock, card: CreditCard, file: FileText, warehouse: Warehouse } as const;

export function InfoPanels({ panels }: { panels: InfoPanelData[] }) {
  const t = useTranslations("Info");
  const [active, setActive] = useState(panels[0]?.id ?? "");
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <nav aria-label={t("faqTitle")} className="flex flex-wrap gap-2 lg:flex-col">
        {panels.map((panel) => {
          const Icon = ICONS[panel.icon];
          const selected = panel.id === active;
          return (
            <button
              key={panel.id}
              type="button"
              aria-current={selected ? "true" : undefined}
              onClick={() => { setActive(panel.id); setOpenFaq(null); }}
              className={`flex min-h-11 items-center gap-3 rounded-xl border-2 px-4 text-left text-sm font-bold transition-colors ${
                selected ? "border-[#007A33] bg-green-soft text-green-deep" : "border-line bg-white text-ink hover:border-green"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {panel.title}
            </button>
          );
        })}
      </nav>

      <div>
        {panels.map((panel) => {
          const selected = panel.id === active;
          if (!selected) return null;
          const Icon = ICONS[panel.icon];
          return (
            <section key={panel.id} className={`rounded-2xl p-6 sm:p-8 ${panel.boxClass}`}>
              <div className={`flex items-center gap-3 ${panel.iconClass}`}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/80"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h2 className="font-display text-2xl">{panel.title}</h2>
              </div>
              <div className="mt-6 space-y-3 text-sm leading-relaxed">
                {panel.lines.filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
              </div>
              {panel.faqs && panel.faqs.length > 0 && (
                <div className="mt-6 divide-y divide-current/20 border-y border-current/20">
                  {panel.faqs.map((faq, i) => {
                    const id = `${panel.id}-faq-${i}`;
                    const isOpen = openFaq === id;
                    return (
                      <div key={id} className="py-4">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={id}
                          onClick={() => setOpenFaq(isOpen ? null : id)}
                          className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-semibold"
                        >
                          {faq.q}
                          <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                        </button>
                        {isOpen && <p id={id} className="mt-3 max-w-[55ch] text-sm opacity-90">{faq.a}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
              {panel.link && (
                <Link href={panel.link.href} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-yellow px-5 py-2.5 text-sm font-bold text-ink">
                  {panel.link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
