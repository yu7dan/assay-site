"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";

/**
 * Blocks built to the specifications published by the reference's free section
 * library. Each one names the spec it implements, because the point of this file
 * is that the layout decisions are someone else's and only the content is mine.
 */

/* ---------------------------------------------------------------------------
   1 · Expanding card row
   Spec: "testimonial-02-halo — an interactive horizontal expanding-card
   'Success Stories' section … where hovering a card springs it wide to reveal a
   dark quote panel while the others compress."
--------------------------------------------------------------------------- */

export type ExpandingCard = {
  id: string;
  label: string;
  title: string;
  body: string;
  tone?: "accent" | "neutral";
};

export function ExpandingRow({ cards }: { cards: ExpandingCard[] }) {
  const [openId, setOpenId] = useState<string | null>(cards[0]?.id ?? null);

  return (
    <div className="expand-row" role="list">
      {cards.map((c) => {
        const open = openId === c.id;
        return (
          <motion.div
            key={c.id}
            role="listitem"
            className="expand-card"
            data-open={open}
            data-tone={c.tone ?? "neutral"}
            onMouseEnter={() => setOpenId(c.id)}
            onFocus={() => setOpenId(c.id)}
            onClick={() => setOpenId(c.id)}
            tabIndex={0}
            animate={{ flexGrow: open ? 2.6 : 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <div className="expand-head">
              <span className="expand-label">{c.label}</span>
              <h3 className="expand-title">{c.title}</h3>
            </div>
            <motion.div
              className="expand-body"
              initial={false}
              animate={{ opacity: open ? 1 : 0, height: open ? "auto" : 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <p>{c.body}</p>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   2 · Three-column frosted panel
   Spec: "pricing-06-kelo — a 3-column section with a layered glassmorphism
   panel: a background photo behind a frosted white inner panel that holds three
   plan columns separated by hairline dividers."
--------------------------------------------------------------------------- */

export type Panel = {
  kicker: string;
  title: string;
  body: string;
  points: string[];
  href: string;
  cta: string;
};

export function FrozenPanel({ panels }: { panels: Panel[] }) {
  return (
    <div className="frost">
      <div className="frost-glare" aria-hidden />
      <div className="frost-inner">
        {panels.map((p, i) => (
          <motion.a
            key={p.href}
            href={p.href}
            className="frost-col"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.42, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="frost-kicker">{p.kicker}</span>
            <h3 className="frost-title">{p.title}</h3>
            <p className="frost-body">{p.body}</p>
            <ul className="frost-points">
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <span className="frost-cta">
              {p.cta}
              <ArrowRight size={13} strokeWidth={2.2} aria-hidden />
            </span>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   3 · Sticky intro + accordion stack
   Spec: "faq-03-moxo — a two-column section pairing a sticky left-hand intro
   (eyebrow pill, headline, paragraph, arrow CTA) with a right-hand stack of
   soft accordion cards whose circular Plus icon animates."
--------------------------------------------------------------------------- */

export type QA = { q: string; a: string };

export function StickyFaq({
  eyebrow,
  title,
  body,
  cta,
  ctaHref,
  items,
}: {
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  ctaHref: string;
  items: QA[];
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="faq">
      <div className="faq-intro">
        <span className="faq-pill">{eyebrow}</span>
        <h2 className="faq-title">{title}</h2>
        <p className="faq-body">{body}</p>
        <a className="faq-cta" href={ctaHref}>
          {cta}
          <ArrowRight size={14} strokeWidth={2.2} aria-hidden />
        </a>
      </div>

      <div className="faq-stack">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="faq-card" data-open={isOpen}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <motion.span
                  className="faq-plus"
                  animate={{ rotate: isOpen ? 135 : 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  {isOpen ? (
                    <Minus size={14} strokeWidth={2.2} aria-hidden />
                  ) : (
                    <Plus size={14} strokeWidth={2.2} aria-hidden />
                  )}
                </motion.span>
              </button>
              <motion.div
                className="faq-a"
                initial={false}
                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              >
                <p>{item.a}</p>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   4 · Hairline-divided card row
   Spec: "team-03-pixa — a single horizontal row of cards separated by hairline
   vertical dividers, framed top and bottom."
--------------------------------------------------------------------------- */

export type Stat = { value: string; label: string; note?: string };

export function DividedRow({ items }: { items: Stat[] }) {
  return (
    <div className="divided-row">
      {items.map((s, i) => (
        <motion.div
          key={s.label}
          className="divided-cell"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="divided-value">{s.value}</span>
          <span className="divided-label">{s.label}</span>
          {s.note ? <span className="divided-note">{s.note}</span> : null}
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   5 · Count-up metric bar
   Spec: "stats-metrics-vendo — a three-column horizontal metrics bar … featuring
   a pill-shaped toggle whose white knob slides back and forth on a loop and
   count-up animated stat numbers."
--------------------------------------------------------------------------- */

export type Metric = {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  tone?: "good" | "bad" | "flat";
};

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const duration = 900;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      // easeOutExpo: fast start, settles exactly on the value
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setN(to * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [started, to]);

  const shown = Number.isInteger(to) ? Math.round(n) : n.toFixed(1);
  return (
    <motion.span
      onViewportEnter={() => setStarted(true)}
      viewport={{ once: true, margin: "-40px" }}
    >
      {prefix}
      {shown}
      {suffix}
    </motion.span>
  );
}

export function MetricBar({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="metric-bar">
      {metrics.map((m, i) => (
        <motion.div
          key={m.label}
          className="metric-cell"
          data-tone={m.tone ?? "flat"}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="metric-value">
            <CountUp to={m.value} prefix={m.prefix} suffix={m.suffix} />
          </span>
          <span className="metric-label">{m.label}</span>
        </motion.div>
      ))}
    </div>
  );
}


/* ---------------------------------------------------------------------------
   6 · Scroll reveal for whole sections
   Rhythm taken from `header-02-solra` ("built with React, Next.js, and Framer
   Motion"): a short rise and fade with a long ease-out, staggered by child.
--------------------------------------------------------------------------- */

export function SectionReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
   7 · Narrative section
   Each block arrives as a group, then its children resolve one after another —
   the reading order the copy already has. `useScroll` gives the section a
   progress value so the entrance is tied to position rather than to a fixed
   timeout, which is what makes a long page feel paced rather than assembled.
--------------------------------------------------------------------------- */

export function NarrativeSection({
  children,
  className,
  mode = "rise",
}: {
  children: React.ReactNode;
  className?: string;
  mode?: NarrativeMode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "start 0.5"],
  });
  const m = MODES[mode];
  // A horizontal entrance is a desktop gesture: on a phone the same offset
  // pushes content past the viewport edge and the document scrolls sideways.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const opacity = useTransform(scrollYProgress, [0, 0.7], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], m.y as unknown as number[]);
  const xRaw = useTransform(scrollYProgress, [0, 1], m.x as unknown as number[]);
  const x = narrow ? 0 : xRaw;
  const scale = useTransform(scrollYProgress, [0, 1], m.scale as unknown as number[]);
  const filter = useTransform(
    scrollYProgress,
    [0, 1],
    [`blur(${m.blur[0]}px)`, `blur(${m.blur[1]}px)`],
  );

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ opacity, y, x, scale, filter }}
    >
      {children}
    </motion.div>
  );
}

/** Children resolve in sequence as the block enters. */
export function Stagger({
  children,
  gap = 0.09,
  className,
}: {
  children: React.ReactNode;
  gap?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-70px" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: gap } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 18 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
   8 · Scroll-scrubbed section entrances, in four grammars
   Each mode maps the same scroll progress onto a different pair of transforms,
   so consecutive sections resolve differently: one rises, one spreads apart, one
   drifts sideways, one settles from a slight over-scale.
--------------------------------------------------------------------------- */

const MODES = {
  rise: { y: [44, 0], scale: [1, 1], x: [0, 0], blur: [8, 0] },
  spread: { y: [24, 0], scale: [0.965, 1], x: [0, 0], blur: [4, 0] },
  drift: { y: [18, 0], scale: [1, 1], x: [34, 0], blur: [6, 0] },
  settle: { y: [0, 0], scale: [1.035, 1], x: [0, 0], blur: [10, 0] },
} as const;

export type NarrativeMode = keyof typeof MODES;
