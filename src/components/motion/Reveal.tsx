"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Rivelazione allo scroll (una volta sola), rispettando prefers-reduced-motion. */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
  as = "div",
  id,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  id?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      id={id}
      className={className}
      // Stato iniziale IDENTICO su server e client (anche con reduced motion):
      // il ramo `reduce ? false : ...` causava un hydration mismatch. Con
      // reduce la transizione ha durata 0 → comparsa istantanea.
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{
        duration: reduce ? 0 : 0.55,
        delay: reduce ? 0 : delay,
        ease: EASE,
      }}
    >
      {children}
    </M>
  );
}

/** Titolo display che entra parola per parola (hero). */
export function AnimatedTitle({
  text,
  className,
  highlight,
}: {
  text: string;
  className?: string;
  highlight?: string[];
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, i) => {
        const bare = w.toLowerCase().replace(/[.,:;!?]/g, "");
        const isHi = highlight?.some(
          (h) => h.toLowerCase().replace(/[.,:;!?]/g, "") === bare,
        );
        return (
          <Fragment key={i}>
            <span aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span
                className={`inline-block ${isHi ? "bg-yellow px-[0.12em] text-ink rounded-[0.16em]" : ""}`}
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: reduce ? 0 : 0.62,
                  delay: reduce ? 0 : 0.08 + i * 0.09,
                  ease: EASE,
                }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </h1>
  );
}

/** Ingresso a cascata per gruppi (CTA, chip, card). */
export function Fade({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
