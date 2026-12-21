"use client";

import { useEffect, useRef } from "react";

/**
 * Momento assegnato dalla Taste skill: word-highlight.
 * La frase si accende parola per parola mentre attraversa il centro dello
 * schermo (e torna indietro salendo). Le parole chiave vanno in giallo.
 */
export function WordHighlight({
  sentence,
  keys = [],
  className = "",
}: {
  sentence: string;
  keys?: string[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = sentence.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>(".wh-word"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spans.forEach((s) => s.classList.add("wh-on"));
      return;
    }
    let raf = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progresso: 0 quando il blocco entra dal basso, 1 quando esce sopra
      const progress = Math.min(
        1,
        Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.7 + rect.height)),
      );
      const lit = Math.floor(progress * spans.length * 1.15);
      spans.forEach((s, i) => s.classList.toggle("wh-on", i < lit));
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sentence]);

  return (
    <p ref={ref} className={className} aria-label={sentence}>
      {words.map((w, i) => {
        const isKey = keys.some(
          (k) =>
            w.toLowerCase().replace(/[.,:;!?]/g, "") ===
            k.toLowerCase().replace(/[.,:;!?]/g, ""),
        );
        return (
          <span aria-hidden key={i}>
            <span className={`wh-word${isKey ? " wh-key" : ""}`}>{w}</span>{" "}
          </span>
        );
      })}
    </p>
  );
}
