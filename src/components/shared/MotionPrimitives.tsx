import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function PageTransition({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.1 : 0.25,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function SectionReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const SNOW_PARTICLES = [
  { id: 1, left: "8%", delay: "0s", duration: "11s", size: 5 },
  { id: 2, left: "19%", delay: "2s", duration: "13s", size: 4 },
  { id: 3, left: "31%", delay: "1s", duration: "10s", size: 6 },
  { id: 4, left: "44%", delay: "3.5s", duration: "14s", size: 4 },
  { id: 5, left: "58%", delay: "0.5s", duration: "12s", size: 5 },
  { id: 6, left: "71%", delay: "2.5s", duration: "11s", size: 6 },
  { id: 7, left: "83%", delay: "1.5s", duration: "13s", size: 4 },
  { id: 8, left: "92%", delay: "4s", duration: "12s", size: 5 },
];

/**
 * Low-density ambient snowfall strictly for the Home hero.
 * Automatically disabled when prefers-reduced-motion is active.
 */
export function GentleSnowfall() {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SNOW_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 420, opacity: [0, 0.55, 0.55, 0] }}
          transition={{
            repeat: Infinity,
            duration: Number.parseFloat(p.duration),
            delay: Number.parseFloat(p.delay),
            ease: "linear",
          }}
          style={{ left: p.left, width: p.size, height: p.size }}
          className="absolute top-0 rounded-full bg-gold-400/45"
        />
      ))}
    </div>
  );
}
