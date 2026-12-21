"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import type { OpeningEvent } from "@/lib/events/types";
import { isoToRomeLocal } from "@/lib/events/time";

const TYPES = ["early_close", "half_day", "gates_closed", "special_hours"] as const;

export function AdminEvents() {
  const t = useTranslations("events");
  const ta = useTranslations("admin");
  const [events, setEvents] = useState<OpeningEvent[]>([]);
  const [form, setForm] = useState({ start: "", end: "", type: "early_close" as (typeof TYPES)[number], message: "" });
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/events", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as { events: OpeningEvent[] };
    setEvents(json.events);
  }

  useEffect(() => {
    const id = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(id);
  }, []);

  async function post(body: Record<string, string>) {
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; events?: OpeningEvent[] };
      if (!res.ok) throw new Error(json.error || ta("error"));
      if (json.events) setEvents(json.events);
      await load();
      setFeedback(ta("saved"));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : ta("error"));
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void post({ action: "create", startLocal: form.start, endLocal: form.end, type: form.type, message: form.message });
    setForm({ start: "", end: "", type: "early_close", message: "" });
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-7">
      <h2 className="border-b border-line pb-3 text-base font-extrabold text-ink">{t("adminTitle")}</h2>
      <p className="mt-3 text-xs text-muted">Europe/Rome · Via Umbria 14 · +30 giorni</p>

      <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-start" className="block text-sm font-bold text-ink">{t("startLabel")}</label>
          <input id="ev-start" type="datetime-local" required value={form.start}
            onChange={(e) => setForm({ ...form, start: e.target.value })} className="field min-h-11 mt-1" />
        </div>
        <div>
          <label htmlFor="ev-end" className="block text-sm font-bold text-ink">{t("endLabel")}</label>
          <input id="ev-end" type="datetime-local" required value={form.end}
            onChange={(e) => setForm({ ...form, end: e.target.value })} className="field min-h-11 mt-1" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-type" className="block text-sm font-bold text-ink">{t("typeLabel")}</label>
          <select id="ev-type" value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as (typeof TYPES)[number] })} className="field min-h-11 mt-1">
            {TYPES.map((type) => <option key={type} value={type}>{t(type)}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-message" className="block text-sm font-bold text-ink">{t("messageLabel")}</label>
          <textarea id="ev-message" rows={3} required maxLength={500} value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })} className="field min-h-11 mt-1" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="min-h-11 rounded-lg bg-[#007A33] px-5 font-bold text-white disabled:opacity-60">
            {t("save")}
          </button>
        </div>
      </form>

      {feedback && <p role="status" className="mt-3 text-sm font-semibold text-green-deep">{feedback}</p>}

      <h3 className="mt-7 text-sm font-bold text-ink">{t("adminNew")}</h3>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {events.length === 0 && <li className="py-3 text-sm text-muted">{t("none")}</li>}
        {events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
            <div>
              <p className="font-semibold">{isoToRomeLocal(event.startIso)} → {isoToRomeLocal(event.endIso)}</p>
              <p className="text-muted">{t(event.type)} — {event.message}</p>
            </div>
            <button type="button" onClick={() => void post({ action: "delete", id: event.id })}
              aria-label={t("deleted")} className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-red hover:bg-red-soft">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
