// src/components/landing/ConceptSection.jsx
import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useReducedMotion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ─── HELPERS ─────────────────────────────────────────────────────────────── */

/** Split text into animated word spans */
function SplitWords({ text, inView, baseDelay = 0, className = "" }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", marginRight: "0.28em" }}>
          <motion.span
            aria-hidden="true"
            style={{ display: "inline-block" }}
            initial={{ y: "105%", opacity: 0 }}
            animate={inView ? { y: "0%", opacity: 1 } : {}}
            transition={{
              duration: 0.72,
              delay: baseDelay + i * 0.065,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ─── 3-D TILT CARD ───────────────────────────────────────────────────────── */
function TiltCard({ children, className = "" }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 180, damping: 28 });
  const springRy = useSpring(ry, { stiffness: 180, damping: 28 });

  const handleMove = (e) => {
    if (prefersReducedMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    rx.set(dy * -6);
    ry.set(dx * 6);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX: springRx,
        rotateY: springRy,
        transformStyle: "preserve-3d",
        perspective: 900,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── FEATURES LIST ───────────────────────────────────────────────────────── */
const FEATURES = [
  { label: "Interactive timelines",    icon: "⟲" },
  { label: "Divergent turning points", icon: "⟐" },
  { label: "AI-powered insights",      icon: "✦" },
];

/* ─── CONCEPT SECTION ─────────────────────────────────────────────────────── */
export const ConceptSection = () => {
  const navigate = useNavigate();
  const sectionRef  = useRef(null);
  const headRef     = useRef(null);
  const lineRef     = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  /* Framer scroll parallax */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imgY       = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const imgScale   = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.06]);
  const badgeY     = useTransform(scrollYProgress, [0, 1], [0, -20]);

  /* InView for text animations */
  const leftInView = useInView(sectionRef, { once: true, margin: "-80px" });

  /* GSAP: animated reveal line under heading */
  useEffect(() => {
    if (prefersReducedMotion || !lineRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  /* Cursor-reactive glow on image card */
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [cardHovered, setCardHovered] = useState(false);

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  /* ── RENDER ─────────────────────────────────────────────────────────────── */
  return (
    <section
      ref={sectionRef}
      className="relative z-10 py-24 lg:py-36 px-4 sm:px-6 lg:px-12 overflow-hidden bg-[#050505]"
    >
      {/* Ambient background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 70% 55%, rgba(200,233,169,0.04) 0%, transparent 65%)",
        }}
      />
      {/* Hairline rule top */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

      <div className="max-w-[1340px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-10 items-center">

        {/* ── LEFT: TEXT ───────────────────────────────────────────────────── */}
        <div className="lg:col-span-5 flex flex-col justify-center" ref={headRef}>

          {/* Eyebrow tag */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={leftInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 mb-6 self-start"
          >
            <span
              className="w-5 h-[1px] rounded-full"
              style={{ background: "#C8E9A9" }}
            />
            <span className="text-xs font-medium text-[#C8E9A9] tracking-wide uppercase">
              The concept
            </span>
          </motion.div>

          {/* Headline with word-by-word reveal */}
          <div className="mb-3 overflow-visible">
            <h2
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-[#F2F3F0]"
              style={{ maxWidth: "none", textWrap: "balance" }}
            >
              <SplitWords
                text="Explore parallel realities"
                inView={leftInView}
                baseDelay={0.05}
              />
            </h2>
          </div>

          {/* Animated underline */}
          <div
            ref={lineRef}
            className="h-[2px] rounded-full mb-7 self-start"
            style={{
              width: "72px",
              background: "linear-gradient(90deg, #C8E9A9 0%, rgba(200,233,169,0.3) 100%)",
            }}
          />

          {/* Body text */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={leftInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
            className="text-sm sm:text-[15px] text-[#A5A7A3] font-normal leading-[1.72] max-w-sm mb-8"
          >
            Every decision shapes your future. Parallel lets you explore
            alternative versions of your life through interactive timelines,
            divergent turning points, and AI-powered insights.
          </motion.p>

          {/* Feature chips */}
          <div className="flex flex-col gap-2.5 mb-10">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, x: -18 }}
                animate={leftInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.45 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-3 group"
              >
                <span
                  className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 text-xs"
                  style={{
                    background: "rgba(200,233,169,0.08)",
                    border: "1px solid rgba(200,233,169,0.18)",
                    color: "#C8E9A9",
                  }}
                >
                  {f.icon}
                </span>
                <span className="text-sm text-[#A5A7A3] group-hover:text-[#F2F3F0] transition-colors duration-200">
                  {f.label}
                </span>
              </motion.div>
            ))}
          </div>

          {/* CTA button with magnetic hover */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={leftInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.72 }}
          >
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              onClick={() => navigate("/explore")}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-[#F2F3F0] font-semibold text-sm cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#C8E9A9] focus-visible:outline-offset-2"
              style={{
                background: "rgba(16,17,19,0.9)",
                border: "1px solid rgba(41,44,44,1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(200,233,169,0.45)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(41,44,44,1)";
              }}
            >
              <span>Discover more</span>
              <motion.span
                className="inline-flex"
                whileHover={{ x: 3 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <ArrowRight size={13} className="text-[#C8E9A9]" aria-hidden="true" />
              </motion.span>
            </motion.button>
          </motion.div>
        </div>

        {/* ── RIGHT: IMAGE CARD ─────────────────────────────────────────────── */}
        <div className="lg:col-span-7 relative flex items-center justify-center lg:justify-end">
          <TiltCard className="relative w-full max-w-[640px]">
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.95 }}
              animate={leftInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.95, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              onMouseMove={handleCardMouseMove}
              onMouseEnter={() => setCardHovered(true)}
              onMouseLeave={() => setCardHovered(false)}
              onClick={() => navigate("/explore")}
              className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden cursor-pointer"
              style={{ border: "1px solid rgba(41,44,44,1)" }}
            >
              {/* Cursor-reactive spotlight overlay */}
              <motion.div
                className="absolute inset-0 z-10 pointer-events-none"
                animate={{ opacity: cardHovered ? 1 : 0 }}
                transition={{ duration: 0.4 }}
                style={{
                  background: `radial-gradient(circle 240px at ${cursorPos.x}% ${cursorPos.y}%, rgba(200,233,169,0.11) 0%, transparent 70%)`,
                }}
              />

              {/* Parallax image */}
              <motion.div
                className="absolute inset-0"
                style={{ y: imgY, scale: imgScale }}
              >
                <img
                  src="/images/landing-concept-card.png"
                  alt="Parallel realities — a cinematic city at night"
                  className="w-full h-full object-cover"
                  style={{ filter: "brightness(0.88) saturate(1.1)" }}
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1600&q=85";
                  }}
                />
              </motion.div>

              {/* Bottom gradient fade */}
              <div
                className="absolute inset-0 z-20 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, rgba(5,5,5,0.72) 0%, rgba(5,5,5,0.2) 40%, transparent 70%)",
                }}
              />

              {/* Top shimmer */}
              <div className="absolute inset-x-0 top-0 h-[1px] z-30 pointer-events-none bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              {/* Badge — parallax offset */}
              <motion.div
                style={{
                  y: badgeY,
                  background: "rgba(5,5,5,0.80)",
                  border: "1px solid rgba(41,44,44,1)",
                  backdropFilter: "blur(12px)",
                }}
                className="absolute top-4 right-4 z-30 inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#C8E9A9", boxShadow: "0 0 6px #C8E9A9" }}
                />
                <span className="text-xs font-medium text-[#F2F3F0]">Realities</span>
              </motion.div>

              {/* Bottom caption */}
              <motion.div
                className="absolute bottom-0 inset-x-0 z-30 p-5"
                initial={{ opacity: 0, y: 10 }}
                animate={leftInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs text-[#A5A7A3] font-normal">
                  Every path not taken — now explorable
                </p>
              </motion.div>
            </motion.div>

            {/* Decorative glow halo behind card */}
            <div
              className="absolute -inset-px -z-10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-xl pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 60% 40% at 60% 50%, rgba(200,233,169,0.12) 0%, transparent 70%)",
              }}
            />
          </TiltCard>

          {/* Floating side accent: parallel timeline lines */}
          <motion.div
            className="absolute -left-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-2 pointer-events-none"
            initial={{ opacity: 0, x: -12 }}
            animate={leftInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {[1, 0.4, 0.15].map((o, i) => (
              <motion.div
                key={i}
                className="rounded-full"
                style={{
                  width: "2px",
                  height: i === 0 ? "56px" : i === 1 ? "32px" : "18px",
                  background: `rgba(200,233,169,${o})`,
                }}
                animate={{ scaleY: [1, 1.12, 1] }}
                transition={{
                  duration: 2.4 + i * 0.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.3,
                }}
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* ── BOTTOM: THIN DIVIDER LINE ────────────────────────────────────── */}
      <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

      {/* prefers-reduced-motion: static fallback is already handled by not animating */}
    </section>
  );
};

export default ConceptSection;
