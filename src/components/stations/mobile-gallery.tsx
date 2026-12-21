"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

const PHOTOS = [
  { src: "/images/hero-cervi.jpg", alt: "Pompa Via Fratelli Cervi" },
  { src: "/images/cervi-tramonto.jpg", alt: "Pensilina al tramonto" },
  { src: "/images/umbria-aerial.jpg", alt: "Piazzale Via Umbria" },
  { src: "/images/umbria-sera.jpg", alt: "Rifornimento serale" },
  { src: "/images/insegna-logo.jpg", alt: "Insegna Outlet Carburanti" },
];

export function MobileGallery({ faqs }: { faqs: Array<{ q: string; a: string }> }) {
  const t = useTranslations("Contact");
  const [index, setIndex] = useState(0);
  const photo = PHOTOS[index];

  return (
    <section className="mt-10 md:hidden" aria-label={t("mobileGalleryLabel")}>
      <h2 className="font-display text-2xl">{t("mobileGalleryLabel")}</h2>
      <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-eggshell">
        <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-cover" />
        <button
          type="button"
          onClick={() => setIndex((i) => (i - 1 + PHOTOS.length) % PHOTOS.length)}
          aria-label="Foto precedente"
          className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => (i + 1) % PHOTOS.length)}
          aria-label="Foto successiva"
          className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="absolute bottom-2 rounded-full bg-ink/80 px-3 py-1 text-xs text-white">
          {index + 1} / {PHOTOS.length}
        </span>
      </div>

      <h2 className="font-display mt-8 text-2xl">{t("faqTitle")}</h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {faqs.map((faq, i) => (
          <details key={i} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-ink">
              {faq.q}
              <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
            </summary>
            <p className="mt-3 text-sm text-muted">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
