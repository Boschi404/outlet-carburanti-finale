"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { X, AlertTriangle } from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import type { OpeningEvent } from "@/lib/events/types";

const EXCLUDED = ["/admin", "/cookie-policy", "/privacy-policy"];
const SESSION_KEY = "oc-events-popup-shown";

function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "sl" ? "sl-SI" : locale === "en" ? "en-GB" : "it-IT", {
    timeZone: "Europe/Rome",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function EventNotices({ events }: { events: OpeningEvent[] }) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("events");
  const [showPopup, setShowPopup] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const hidden = EXCLUDED.some((p) => pathname === p || pathname.startsWith(p + "/"));

  useEffect(() => {
    if (hidden || events.length === 0) return;
    let shown = false;
    try { shown = window.sessionStorage.getItem(SESSION_KEY) === "1"; } catch { /* no storage */ }
    if (!shown) {
      try { window.sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* no storage */ }
      const id = window.setTimeout(() => setShowPopup(true), 0);
      return () => window.clearTimeout(id);
    }
  }, [hidden, events.length]);

  useEffect(() => {
    if (!showPopup) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowPopup(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showPopup]);

  if (hidden || events.length === 0) return null;

  return (
    <>
      <div
        role="status"
        className="border-b-2 border-[#8f1f0d] bg-[#c6361d] px-4 py-2 text-center text-sm font-semibold text-white"
      >
        <span className="mr-2 inline-flex items-center gap-1 uppercase tracking-wide">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {t("barLabel")}
        </span>
        {events.map((e) => (
          <span key={e.id} className="mr-3 inline-block">
            {formatDate(e.startIso, locale)} – {formatDate(e.endIso, locale)}: {e.message}
          </span>
        ))}
      </div>

      {showPopup && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4" onMouseDown={() => setShowPopup(false)}>
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="event-popup-title"
            aria-describedby="event-popup-body"
            className="w-full max-w-lg rounded-2xl border-2 border-[#8f1f0d] bg-white p-6 shadow-xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-[#c6361d]" aria-hidden="true" />
              <div>
                <h2 id="event-popup-title" className="font-display text-xl font-bold text-ink">{t("popupTitle")}</h2>
                <p id="event-popup-body" className="mt-2 text-sm text-muted">{t("popupBody")}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {events.map((e) => (
                    <li key={e.id} className="rounded-lg bg-[#FBE8CF] p-3">
                      <span className="font-semibold">{formatDate(e.startIso, locale)} – {formatDate(e.endIso, locale)}</span>
                      <span className="block">{e.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setShowPopup(false)}
                aria-label={t("close")}
                className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line hover:bg-eggshell"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
