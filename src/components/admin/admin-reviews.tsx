"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { ReviewsState, ReviewsSummary } from "@/lib/reviews/types";

interface ResponseData {
  state: ReviewsState;
  summary: ReviewsSummary;
  backend: string;
}

export function AdminReviews() {
  const t = useTranslations("reviews");
  const ta = useTranslations("admin");
  const [data, setData] = useState<ResponseData | null>(null);
  const [form, setForm] = useState({ umbriaCount: "0", umbriaAverage: "0", cerviCount: "0", cerviAverage: "0" });
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as ResponseData;
    setData(json);
    setForm({
      umbriaCount: String(json.state.umbria.count),
      umbriaAverage: String(json.state.umbria.average),
      cerviCount: String(json.state.cervi.count),
      cerviAverage: String(json.state.cervi.average),
    });
  }

  useEffect(() => {
    const id = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(id);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          umbria: { count: Number(form.umbriaCount), average: Number(form.umbriaAverage) },
          cervi: { count: Number(form.cerviCount), average: Number(form.cerviAverage) },
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || ta("error"));
      await load();
      setFeedback(ta("saved"));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : ta("error"));
    } finally {
      setBusy(false);
    }
  }

  const numberField = (key: keyof typeof form, label: string) => (
    <div>
      <label htmlFor={`rev-${key}`} className="block text-sm font-bold text-ink">{label}</label>
      <input
        id={`rev-${key}`}
        type="number"
        min={0}
        max={key.toLowerCase().includes("average") ? 5 : 100000}
        step={key.toLowerCase().includes("average") ? "0.1" : "1"}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="field min-h-11 mt-1"
      />
    </div>
  );

  return (
    <section className="rounded-xl border border-line bg-white p-5 sm:p-7">
      <h2 className="border-b border-line pb-3 text-base font-extrabold text-ink">{ta("reviewsTitle")}</h2>
      {data && (
        <p className="mt-3 text-sm text-muted">
          {t("totalLabel")}: <strong>{data.summary.total}</strong> · {t("averageLabel")}:{" "}
          <strong>{data.summary.weightedAverage ?? t("noReviews")}</strong>
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-5 grid gap-5 sm:grid-cols-2">
        {numberField("umbriaCount", `${t("umbria")} — ${t("totalLabel")}`)}
        {numberField("umbriaAverage", `${t("umbria")} — ${t("averageLabel")}`)}
        {numberField("cerviCount", `${t("cervi")} — ${t("totalLabel")}`)}
        {numberField("cerviAverage", `${t("cervi")} — ${t("averageLabel")}`)}
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="min-h-11 rounded-lg bg-[#007A33] px-5 font-bold text-white disabled:opacity-60">
            {ta("save")}
          </button>
        </div>
      </form>
      {feedback && <p role="status" className="mt-3 text-sm font-semibold text-green-deep">{feedback}</p>}
      <p className="mt-4 text-xs text-muted">{t("note")}</p>
    </section>
  );
}
