import { Link } from "@/i18n/navigation";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  ShieldCheck,
  TriangleAlert,
  Warehouse,
} from "lucide-react";

export interface InfoPanelData {
  id: string;
  title: string;
  icon: "clock" | "card" | "file" | "warehouse";
  tone: "hours" | "payments" | "invoicing" | "depot";
  lines?: string[];
  chips?: string[];
  stations?: Array<{ name: string; lines: string[] }>;
  callout?: { title: string; body: string };
  note?: string;
  badge?: string;
  faqs?: Array<{ q: string; a: string }>;
  link?: { href: string; label: string };
}

const ICONS = { clock: Clock, card: CreditCard, file: FileText, warehouse: Warehouse } as const;

const TONES = {
  hours: {
    section: "border-line bg-white text-ink",
    iconBox: "bg-green-soft text-green-deep",
    body: "text-muted",
    button: "bg-green text-white hover:bg-green-deep",
    divider: "divide-line border-line",
    chevron: "text-green-deep",
    answer: "text-muted",
    summary: "text-ink",
  },
  payments: {
    section: "border-line bg-white text-ink",
    iconBox: "bg-yellow text-ink",
    body: "text-muted",
    button: "bg-green text-white hover:bg-green-deep",
    divider: "divide-line border-line",
    chevron: "text-green-deep",
    answer: "text-muted",
    summary: "text-ink",
  },
  invoicing: {
    section: "wash-ink border-white/10 bg-ink text-white",
    iconBox: "bg-yellow text-ink",
    body: "text-white/80",
    button: "bg-yellow text-ink hover:bg-[#e0a70f]",
    divider: "divide-white/15 border-white/15",
    chevron: "text-yellow",
    answer: "text-white/80",
    summary: "text-white",
  },
  depot: {
    section: "border-2 border-dashed border-yellow bg-yellow-soft/45 text-ink",
    iconBox: "bg-yellow text-ink",
    body: "text-ink/75",
    button: "bg-green text-white hover:bg-green-deep",
    divider: "divide-line border-line",
    chevron: "text-green-deep",
    answer: "text-muted",
    summary: "text-ink",
  },
} as const;

export function InfoPanels({
  panels,
  sectionsLabel,
}: {
  panels: InfoPanelData[];
  sectionsLabel: string;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
      <nav aria-label={sectionsLabel} className="min-w-0 max-w-full lg:sticky lg:top-28">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">
          {sectionsLabel}
        </p>
        <ul className="mt-3 flex w-full gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
          {panels.map((panel) => {
            const Icon = ICONS[panel.icon];
            return (
              <li key={panel.id} className="shrink-0">
                <a
                  href={`#${panel.id}`}
                  className="inline-flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-green hover:text-green-deep"
                >
                  <Icon className="h-4 w-4 shrink-0 text-green-deep" aria-hidden="true" />
                  {panel.title}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0 space-y-6 sm:space-y-8">
        {panels.map((panel) => {
          const Icon = ICONS[panel.icon];
          const tone = TONES[panel.tone];
          return (
            <article
              key={panel.id}
              id={panel.id}
              className={`scroll-mt-28 overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-8 ${tone.section}`}
            >
              <header className="flex items-start gap-4">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone.iconBox}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-2xl leading-tight sm:text-3xl">{panel.title}</h2>
                  {panel.badge && (
                    <p className="mt-2 inline-flex rounded-full bg-yellow/60 px-3 py-1 text-xs font-semibold text-ink">
                      {panel.badge}
                    </p>
                  )}
                </div>
              </header>

              {panel.stations && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {panel.stations.map((station) => (
                    <div
                      key={station.name}
                      className="rounded-2xl border border-line bg-bone p-5"
                    >
                      <p className="flex items-start gap-2 font-semibold text-ink">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-deep" aria-hidden="true" />
                        <span>{station.name}</span>
                      </p>
                      <div className="mt-3 space-y-1.5 text-sm leading-relaxed text-muted">
                        {station.lines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {panel.lines && panel.lines.length > 0 && (
                <div className={`mt-5 space-y-3 text-[15px] leading-relaxed ${tone.body}`}>
                  {panel.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              )}

              {panel.chips && panel.chips.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {panel.chips.map((chip) => (
                    <li
                      key={chip}
                      className="inline-flex items-center gap-1.5 rounded-full border border-green/20 bg-green-soft px-3 py-1.5 text-sm font-semibold text-green-deep"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-green" aria-hidden="true" />
                      {chip}
                    </li>
                  ))}
                </ul>
              )}

              {panel.callout && (
                <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow text-ink">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl leading-snug text-white">
                      {panel.callout.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/80">
                      {panel.callout.body}
                    </p>
                  </div>
                </div>
              )}

              {panel.note && (
                <div className="mt-6 flex gap-3 rounded-2xl border border-dashed border-yellow bg-yellow-soft/70 p-4 text-sm leading-relaxed text-ink/80">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6A00]" aria-hidden="true" />
                  <p>{panel.note}</p>
                </div>
              )}

              {panel.faqs && panel.faqs.length > 0 && (
                <div className={`mt-6 divide-y border-y ${tone.divider}`}>
                  {panel.faqs.map((faq, i) => (
                    <details key={faq.q} className="group py-4" open={i === 0}>
                      <summary
                        className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold ${tone.summary}`}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 transition-transform group-open:rotate-180 ${tone.chevron}`}
                          aria-hidden="true"
                        />
                      </summary>
                      <p className={`mt-3 max-w-[60ch] text-sm leading-relaxed ${tone.answer}`}>
                        {faq.a}
                      </p>
                    </details>
                  ))}
                </div>
              )}

              {panel.link && (
                <Link
                  href={panel.link.href}
                  className={`mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${tone.button}`}
                >
                  {panel.link.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
