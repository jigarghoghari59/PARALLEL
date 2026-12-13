// src/components/landing/StatsStrip.jsx
import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, useReducedMotion } from "framer-motion";

/* ─── Animated counter hook ──────────────────────────────────────────────── */
function useCountUp(target, duration = 1800, inView = false) {
  const [display, setDisplay] = useState("0");
  const rafRef = useRef(null);

  useEffect(() => {
    if (!inView) return;
    // Parse numeric part and suffix separately
    const match = String(target).match(/^([\d.]+)([KkMm+%]*)$/);
    if (!match) { setDisplay(target); return; }
    const end    = parseFloat(match[1]);
    const suffix = match[2];
    const start  = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Expo ease-out
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const value = eased * end;
      setDisplay(
        (value % 1 === 0 || progress === 1 ? Math.round(value) : value.toFixed(1)) + suffix
      );
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [inView, target, duration]);

  return display;
}

/* ─── Single stat card ───────────────────────────────────────────────────── */
function StatCard({ item, idx, once }) {
  const navigate = useNavigate();
  const ref = useRef(null);
  const inView = useInView(ref, { once, margin: "-40px" });
  const prefersReducedMotion = useReducedMotion();
  const count = useCountUp(item.value, 1600, prefersReducedMotion ? true : inView);
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => navigate(item.path)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-col items-center justify-center gap-3 py-6 px-6 cursor-pointer group overflow-hidden"
      tabIndex={0}
      role="button"
      aria-label={`${item.value} ${item.label}`}
      onKeyDown={(e) => e.key === "Enter" && navigate(item.path)}
      style={{ outline: "none" }}
    >
      {/* Hover spotlight */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background:
            "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(200,233,169,0.07) 0%, transparent 70%)",
        }}
      />

      {/* Icon box with animated ring */}
      <div className="relative shrink-0">
        <motion.div
          animate={{
            boxShadow: hovered
              ? "0 0 0 1px rgba(200,233,169,0.5), 0 0 20px rgba(200,233,169,0.12)"
              : "0 0 0 1px rgba(41,44,44,1)",
          }}
          transition={{ duration: 0.35 }}
          className="w-14 h-14 rounded-2xl bg-[#101113] flex items-center justify-center transition-colors"
        >
          <motion.div
            animate={{ scale: hovered ? 1.1 : 1 }}
            transition={{ type: "spring", stiffness: 350, damping: 22 }}
          >
            {item.icon}
          </motion.div>
        </motion.div>
      </div>

      {/* Number */}
      <div className="text-center">
        <div
          className="text-3xl sm:text-4xl font-bold tracking-tight leading-none text-[#F2F3F0] tabular-nums transition-colors duration-300"
          style={{ color: hovered ? "#C8E9A9" : undefined }}
        >
          {count}
        </div>
        <div className="text-xs text-[#A5A7A3] font-normal mt-1.5 leading-snug">
          {item.label}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── StatsStrip ─────────────────────────────────────────────────────────── */
export const StatsStrip = ({ stats }) => {
  const universesCount = stats?.totalUniverses > 10000
    ? `${(stats.totalUniverses / 1000).toFixed(1)}K+` : "10K+";
  const timelinesCount = stats?.totalTimelines > 50000
    ? `${(stats.totalTimelines / 1000).toFixed(1)}K+` : "50K+";
  const decisionsCount = stats?.totalDecisions > 1000000
    ? `${(stats.totalDecisions / 1000000).toFixed(1)}M+` : "1M+";

  const statItems = [
    {
      value: universesCount,
      label: "Universes created",
      path: "/saved",
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7 text-[#C8E9A9]" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="16" rx="14" ry="6" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.4" transform="rotate(-25 16 16)" />
          <ellipse cx="16" cy="16" rx="10" ry="4" stroke="currentColor" strokeWidth="1.5" transform="rotate(-25 16 16)" />
          <circle cx="16" cy="16" r="3.2" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: timelinesCount,
      label: "Timelines explored",
      path: "/explore",
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7 text-[#C8E9A9]" fill="none" aria-hidden="true">
          <circle cx="16" cy="7" r="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 10V18" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 18L10 24" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 18L22 24" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9" cy="25" r="2.5" fill="currentColor" />
          <circle cx="23" cy="25" r="2.5" fill="currentColor" />
        </svg>
      ),
    },
    {
      value: decisionsCount,
      label: "Decisions explored",
      path: "/create",
      icon: (
        <svg viewBox="0 0 32 32" className="w-7 h-7 text-[#C8E9A9]" fill="none" aria-hidden="true">
          <circle cx="10" cy="9" r="3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="22" cy="9" r="3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="23" r="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 20V15M16 15L10 12M16 15L22 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  const stripRef = useRef(null);
  const stripInView = useInView(stripRef, { once: true, margin: "-60px" });

  return (
    <section ref={stripRef} className="relative z-20 px-4 sm:px-6 lg:px-12 my-6">
      <div className="max-w-[1240px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={stripInView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-2xl bg-[#0B0D0E] border border-[#292C2C] overflow-hidden"
        >
          {/* Top shimmer line */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
          {/* Subtle inner glow */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse 50% 70% at 50% 0%, rgba(200,233,169,0.04) 0%, transparent 60%)" }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#292C2C]">
            {statItems.map((item, idx) => (
              <StatCard key={idx} item={item} idx={idx} once={true} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default StatsStrip;
