"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import AdminPanel from "@/components/admin/admin-panel";
import { AdminReviews } from "@/components/admin/admin-reviews";
import { AdminEvents } from "@/components/admin/admin-events";

type Tab = "prices" | "reviews" | "events";

export function AdminPortal() {
  const t = useTranslations("admin");
  const [tab, setTab] = useState<Tab>("prices");

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "prices", label: t("pricesTitle") },
    { id: "reviews", label: t("reviewsTitle") },
    { id: "events", label: t("eventsTitle") },
  ];

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Admin" className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-11 rounded-lg border px-4 text-sm font-bold ${
              tab === item.id ? "border-[#007A33] bg-[#007A33] text-white" : "border-line bg-white text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "prices" && <AdminPanel />}
      {tab === "reviews" && <AdminReviews />}
      {tab === "events" && <AdminEvents />}
    </div>
  );
}
