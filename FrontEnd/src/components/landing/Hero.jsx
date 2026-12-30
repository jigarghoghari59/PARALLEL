// src/components/landing/Hero.jsx
import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import EarthAndMoon from "./EarthAndMoon";

class PlanetErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn("[Hero WebGL]:", err);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const Hero = ({ isLoaded = false, onLearnMoreClick }) => {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );
  const [contentVisible, setContentVisible] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fade in content shortly after mount
  useEffect(() => {
    const t = setTimeout(() => setContentVisible(true), 300);
    return () => clearTimeout(t);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const planetY       = useTransform(scrollYProgress, [0, 1],        [0, 120]);
  const planetOpacity = useTransform(scrollYProgress, [0, 0.55, 0.95],[1, 0.7, 0]);
  const contentY      = useTransform(scrollYProgress, [0, 1],        [0, 60]);
  const contentOpacity= useTransform(scrollYProgress, [0, 0.5],      [1, 0]);
  const scrollDark    = useTransform(scrollYProgress, [0, 0.7, 1],   [0, 0.65, 1]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-dvh w-full flex flex-col items-center justify-center overflow-hidden select-none bg-[#050505] pt-24 pb-10 md:pt-20 md:pb-24"
    >
      {/* ── EARTH GLOBE ───────────────────────────────────────────────────── */}
      <motion.div
        style={{ y: planetY, opacity: planetOpacity }}
        className="absolute inset-0 z-0 overflow-hidden pointer-events-auto"
      >
        <PlanetErrorBoundary>
          <EarthAndMoon
            cameraDistance={isMobile ? 3.7 : 3.35}
            cameraFov={45}
            mouseInteractive={!isMobile}
            cloudOpacity={0.32}
            starCount={isMobile ? 3000 : 5000}
          />
        </PlanetErrorBoundary>
      </motion.div>

      {/* Vignette */}
      <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-[#050505]/90 via-[#050505]/40 to-transparent pointer-events-none z-10" />
      <div className="absolute bottom-0 inset-x-0 h-48 sm:h-64 bg-gradient-to-b from-transparent via-[#050505]/75 to-[#050505] pointer-events-none z-10" />
      <motion.div
        style={{ opacity: scrollDark }}
        className="absolute inset-0 bg-[#050505] pointer-events-none z-10"
      />

      {/* ── FOREGROUND CONTENT ────────────────────────────────────────────── */}
      <motion.div
        style={{ y: isMobile ? 0 : contentY, opacity: contentOpacity }}
        className="relative z-20 w-full flex flex-col items-center text-center px-4 sm:px-6"
      >
        {/* ── HEADLINE ──────────────────────────────────────────────────────
            Line 1: "One Life,"
            Line 2: "Infinite Possibilities"
            "Life" and "Infinite" → sage green, italic serif.
            "One", ",", "Possibilities" → off-white, editorial serif.
        ─────────────────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={contentVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 sm:mb-9 flex flex-col items-center"
          style={{ gap: "0.15em" }}
        >
          {/* LINE 1 — "One Life," */}
          <div
            className="flex items-baseline justify-center flex-wrap"
            style={{
              fontSize: "clamp(1.85rem, 7vw, 5.5rem)",
              gap: "0 0.28em",
              lineHeight: 1.1,
            }}
          >
            <span className="hero-word-plain">One</span>
            <span className="hero-word-accent">Life</span>
            <span className="hero-word-plain">,</span>
          </div>

          {/* LINE 2 — "Infinite Possibilities" */}
          <div
            className="flex items-baseline justify-center flex-wrap"
            style={{
              fontSize: "clamp(1.85rem, 7vw, 5.5rem)",
              gap: "0 0.28em",
              lineHeight: 1.1,
            }}
          >
            <span className="hero-word-accent">Infinite</span>
            <span className="hero-word-plain">Possibilities</span>
          </div>
        </motion.div>

        {/* ── SUBTITLE ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={contentVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 sm:mb-10 max-w-xl px-5 py-3 sm:px-7 sm:py-4 rounded-2xl sm:rounded-full bg-[#0B0D0E]/75 border border-white/12 shadow-lg backdrop-blur-md"
        >
          <p className="text-xs sm:text-sm font-normal text-[#F2F3F0]/85 leading-relaxed">
            Explore counterfactual life trajectories and decisions across parallel digital realities.
          </p>
          <p className="text-[10px] text-[#A5A7A3]/70 mt-1.5 tracking-[0.22em] uppercase">
            — Reimagine · Explore · Compare · Simulate —
          </p>
        </motion.div>

        {/* ── CTA BUTTONS ───────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={contentVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-5"
        >
          <motion.button
            onClick={() => navigate("/explore")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="group relative flex items-center gap-2.5 min-h-[44px] px-7 py-3.5 rounded-full bg-[#C8E9A9] text-[#050505] font-semibold text-sm tracking-tight cursor-pointer overflow-hidden btn-shimmer-sweep focus-visible:outline-2 focus-visible:outline-[#C8E9A9] focus-visible:outline-offset-2 shadow-[0_0_28px_rgba(200,233,169,0.35)]"
          >
            <svg
              className="w-4 h-4 shrink-0 stroke-[2] transition-transform duration-300 group-hover:rotate-45"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"
            >
              <circle cx="12" cy="12" r="5" />
              <ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-25 12 12)" />
            </svg>
            <span className="relative z-10 font-bold">Explore Universes</span>
            <ArrowRight size={15} className="stroke-[2.4] ml-0.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </motion.button>

          <motion.button
            onClick={() => navigate("/create")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="group flex items-center gap-2 min-h-[44px] px-7 py-3.5 rounded-full bg-[#0B0D0E]/80 hover:bg-[#101113] border border-white/15 hover:border-[#C8E9A9]/50 text-[#F2F3F0]/90 hover:text-[#F2F3F0] font-medium text-sm cursor-pointer backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-[#C8E9A9] focus-visible:outline-offset-2"
          >
            <Plus size={15} className="shrink-0 group-hover:text-[#C8E9A9] transition-colors" aria-hidden="true" />
            <span>Create Reality</span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* ── SCROLL INDICATOR ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={contentVisible ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.5 }}
        onClick={onLearnMoreClick}
        className="relative mt-8 md:mt-0 md:absolute md:bottom-8 md:left-1/2 md:-translate-x-1/2 flex flex-col items-center gap-2 z-20 cursor-pointer group select-none min-h-[44px] md:min-h-0 px-3 md:px-0"
      >
        <div className="w-5 h-8 rounded-full border border-[#292C2C] group-hover:border-[#C8E9A9]/50 flex justify-center pt-1.5 transition-colors">
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-2 rounded-full bg-[#A5A7A3]/80"
          />
        </div>
        <span className="text-xs text-[#A5A7A3] group-hover:text-[#F2F3F0] transition-colors">
          Scroll to explore
        </span>
      </motion.div>
    </section>
  );
};

export default Hero;
