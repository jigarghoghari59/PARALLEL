// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  GitFork,
  ArrowRight,
  Play,
  Activity,
    Crosshair,
  Layers,
} from "lucide-react";
import { useUniverse } from "../context/UniverseContext";
import { settingsService } from "../services/settingsService";

export default function Dashboard() {
  const navigate = useNavigate();
  const { universes, stats } = useUniverse();

  const [profile, setProfile] = useState(() => settingsService.getProfile());

  useEffect(() => {
    const handleProfileUpdate = (e) => {
      if (e.detail) setProfile(e.detail);
    };
    window.addEventListener("parallel:profile-updated", handleProfileUpdate);
    return () => window.removeEventListener("parallel:profile-updated", handleProfileUpdate);
  }, []);

  const latest = universes[0] || null;
  const latestReality = latest?.realities?.[0] || null;
  const latestAlt = latest?.realities?.find((r) => r.type !== "original") || latest?.realities?.[1] || null;
  const fmt = (t) => (t ? new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
  const recent = universes.slice(0, 3);

  return (
    <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-8 select-none">
      {/* 1. HERO SECTION: TEXT + PORTAL CINEMATIC ARTWORK */}
      <section className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.1fr_1.3fr] items-center gap-4 py-2 flex-1 min-h-[260px] lg:min-h-[290px]">
        {/* Left Column */}
        <div className="flex flex-col justify-center max-w-[490px] z-10">
          {/* Welcome Capsule Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-rule w-fit mb-3.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="text-xs font-medium text-ink">
              Welcome back, <span className="text-accent">{profile.name?.split(" ")[0] || "Explorer"}</span>
            </span>
          </div>

          <div className="relative mb-3">
            {/* Vivid High-Intensity Halo Glow */}
            <div
              className="absolute -inset-x-8 -inset-y-4 pointer-events-none -z-10 blur-2xl bg-[radial-gradient(ellipse_at_center,rgba(200,233,169,0.5)_0%,rgba(150,120,201,0.3)_40%,transparent_75%)] animate-cosmic-halo"
              aria-hidden="true"
            />
            <motion.h1
              initial="hidden"
              animate="visible"
              className="font-syne text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-[900] tracking-[-0.035em] leading-[1.04] select-none"
            >
              <div className="overflow-hidden py-0.5">
                <motion.span
                  variants={{
                    hidden: { opacity: 0, y: 35, scale: 0.8, filter: "blur(6px)" },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: "blur(0px)",
                      transition: { type: "spring", stiffness: 280, damping: 18, delay: 0.05 },
                    },
                  }}
                  className="inline-block text-white drop-shadow-[0_2px_18px_rgba(255,255,255,0.7)]"
                >
                  One life.
                </motion.span>
              </div>

              <div className="overflow-hidden mt-0.5 py-0.5">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <motion.span
                    variants={{
                      hidden: { opacity: 0, y: 35, scale: 0.8, filter: "blur(6px)" },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: "blur(0px)",
                        transition: { type: "spring", stiffness: 280, damping: 18, delay: 0.2 },
                      },
                    }}
                    className="inline-block laser-sage-text drop-shadow-[0_0_24px_rgba(200,233,169,0.9)] pb-0.5"
                  >
                    Infinite
                  </motion.span>
                  <motion.span
                    variants={{
                      hidden: { opacity: 0, y: 35, scale: 0.8, filter: "blur(6px)" },
                      visible: {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: "blur(0px)",
                        transition: { type: "spring", stiffness: 280, damping: 18, delay: 0.35 },
                      },
                    }}
                    className="inline-block laser-sheen-text drop-shadow-[0_2px_22px_rgba(255,255,255,0.6)]"
                  >
                    possibilities.
                  </motion.span>
                </div>
              </div>
            </motion.h1>
          </div>

          <p className="text-xs sm:text-sm text-muted font-normal leading-relaxed max-w-[380px] mb-6">
            Explore the paths not taken. Discover the lives
            that could have been across digital timelines.
          </p>

          {/* Action Button Row */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/create")}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent hover:bg-accent-muted active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-accent-ink font-semibold text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2"
            >
              <GitFork size={14} className="stroke-[2.5]" aria-hidden="true" />
              <span>Create reality</span>
              <ArrowRight size={13} className="stroke-[2.5]" aria-hidden="true" />
            </button>

            <button
              onClick={() => navigate("/explore")}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-surface hover:bg-card active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none border border-rule hover:border-accent/40 text-ink font-semibold text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2"
            >
              <Play size={11} className="text-accent fill-transparent stroke-[2.4] ml-0.5" aria-hidden="true" />
              <span>Explore timelines</span>
            </button>
          </div>
        </div>

        {/* Right Column: Portal Artwork */}
        <div className="relative w-full h-[240px] sm:h-[280px] lg:h-[300px] flex items-center justify-end overflow-hidden pointer-events-none select-none">
          <div className="relative w-full h-full max-w-[560px] flex items-center justify-end">
            <img
              src="/images/portal-hero.png"
              alt="Cosmic portal horizon"
              className="w-full h-full object-contain object-right"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=85";
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. LIVE STATISTICS */}
      <section className="relative z-10 rounded-card bg-card border border-rule px-5 py-4 grid grid-cols-3 gap-2 my-2">
        {[
          { label: "Universes saved", value: stats.totalUniverses, path: "/saved" },
          { label: "Realities generated", value: stats.totalTimelines, path: "/explore" },
          { label: "Decisions explored", value: stats.totalDecisions, path: "/create" },
        ].map((st) => (
          <button
            key={st.label}
            type="button"
            onClick={() => navigate(st.path)}
            className="text-center cursor-pointer group"
          >
            <p className="text-xl sm:text-2xl font-bold text-ink group-hover:text-accent transition-colors tabular-nums">{st.value}</p>
            <p className="text-xs text-muted mt-1">{st.label}</p>
          </button>
        ))}
      </section>

      {/* 3. CARDS FROM SAVED DATA */}
      {!latest ? (
        <section className="relative z-10 rounded-card bg-card border border-rule p-10 text-center space-y-3">
          <h3 className="text-base font-bold text-ink">No universes yet</h3>
          <p className="text-xs text-muted">Enter a decision and PARALLEL will generate alternate realities.</p>
          <button
            type="button"
            onClick={() => navigate("/create")}
            className="px-6 py-2.5 rounded-full bg-accent text-accent-ink font-semibold text-xs cursor-pointer"
          >
            Create your first universe
          </button>
        </section>
      ) : (
        <section className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 pb-1 w-full">
          <button
            type="button"
            onClick={() => navigate(`/explore/${latest.id}`)}
            className="text-left rounded-card bg-card hover:bg-surface border border-rule hover:border-accent/40 p-4 flex flex-col justify-between h-[170px] cursor-pointer"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink"><Layers size={13} className="text-accent" aria-hidden="true" />Latest universe</span>
              <span className="text-muted">{fmt(latest.createdAt)}</span>
            </div>
            <p className="text-sm font-semibold text-ink line-clamp-3">{latest.originalDecision}</p>
            <p className="text-xs text-muted">{latest.realities?.length || 0} realities · {latest.category}</p>
          </button>

          <button
            type="button"
            onClick={() => latestReality && navigate(`/universe/${latest.id}/reality/${latestReality.id}`)}
            className="text-left rounded-card bg-card hover:bg-surface border border-rule hover:border-accent/40 p-4 flex flex-col justify-between h-[170px] cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink"><Crosshair size={13} className="text-accent" aria-hidden="true" />{latestReality?.type === "original" ? "Original reality" : "First reality"}</span>
            <div>
              <p className="text-sm font-semibold text-ink">{latestReality?.name}</p>
              <p className="text-xs text-muted mt-1 line-clamp-2">{latestReality?.summary}</p>
            </div>
            <p className="text-xs text-muted">{latestReality?.career}</p>
          </button>

          <button
            type="button"
            onClick={() => latestAlt && navigate(`/simulate/${latest.id}/${latestAlt.id}`)}
            disabled={!latestAlt}
            className="text-left rounded-card bg-card hover:bg-surface border border-rule hover:border-accent/40 p-4 flex flex-col justify-between h-[170px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink"><Play size={13} className="text-accent" aria-hidden="true" />Simulate a day</span>
            <div>
              <p className="text-sm font-semibold text-ink">{latestAlt?.name || "No alternate reality yet"}</p>
              <p className="text-xs text-muted mt-1">{latestAlt ? `${latestAlt.career} · ${latestAlt.location}` : "Branch or generate another reality."}</p>
            </div>
            <ArrowRight size={13} className="text-accent" aria-hidden="true" />
          </button>

          <div className="rounded-card bg-card border border-rule p-4 flex flex-col gap-2 h-[170px] overflow-hidden">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink"><Activity size={13} className="text-accent" aria-hidden="true" />Recent universes</span>
            {recent.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => navigate(`/explore/${u.id}`)}
                className="flex items-center justify-between gap-2 text-xs text-left cursor-pointer hover:text-accent"
              >
                <span className="truncate text-ink">{u.title || u.originalDecision}</span>
                <span className="text-muted shrink-0">{fmt(u.createdAt)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. BOTTOM STATUS FOOTER LINE */}
      <footer className="relative z-10 flex items-center justify-center gap-3 pt-4 pb-1 w-full text-center">
        <div className="h-[1px] w-12 sm:w-24 bg-gradient-to-r from-transparent to-rule" />
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span>Step into another reality…</span>
        </div>
        <div className="h-[1px] w-12 sm:w-24 bg-gradient-to-l from-transparent to-rule" />
      </footer>
    </div>
  );
}
