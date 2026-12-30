// src/components/explorer/ComparisonView.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  Briefcase,
  Globe,
  BarChart3,
  ArrowLeftRight,
  MoreVertical,
  Check,
  Star,
  Layers,
  ChevronDown,
  Clock,
  ExternalLink,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getSubjectImage } from "../../utils/subjectImage";

export function ComparisonView({
  universe,
  selectedCategory = "All",
  timeFilter = "All Time",
  onTimeFilterChange,
}) {
  const navigate = useNavigate();

  // State for swapping Reality A and B
  const [isSwapped, setIsSwapped] = useState(false);
  const [activeScrubber, setActiveScrubber] = useState(50); // percentage 0-100
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null); // 'A' | 'B' | null

  // Derive Reality A and Reality B dynamically from universe.realities
  const rawRealityA = universe?.realities?.[0] || null;
  const rawRealityB = universe?.realities?.[1] || universe?.realities?.[0] || null;

  const mapRealityToCard = (reality, label, color) => {
    if (!reality) {
      return {
        badge: label,
        badgeColor: color,
        title: "Baseline Reality",
        subtitle: "Original Timeline • Baseline",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=85",
        meta: [
          { icon: Calendar, label: "2026 - Present" },
          { icon: MapPin, label: "Origin" },
          { icon: Briefcase, label: "Career" },
        ],
        keyEvents: [{ title: "Decision point initiated", date: "Present", active: true }],
        realityId: "default",
        career: "Baseline Path",
        location: "Origin",
        skills: ["Fundamental Core"],
      };
    }
    const keyEvts = (reality.events || []).slice(0, 3).map((e) => ({
      title: e.title,
      date: e.year ? String(e.year) : "Present",
      active: true,
    }));
    if (keyEvts.length === 0) {
      keyEvts.push({ title: reality.name || "Trajectory Initialized", date: "Present", active: true });
    }

    return {
      badge: label,
      badgeColor: color,
      title: reality.name || reality.title || "Reality",
      subtitle: `${reality.career || reality.industry || "Explorer"} • ${reality.location || "Remote"}`,
      image: reality.image || getSubjectImage(reality, { originalDecision: universe?.originalDecision, category: universe?.category }),
      meta: [
        { icon: Calendar, label: reality.events?.[0]?.year ? `${reality.events[0].year} - Present` : "2026 - Present" },
        { icon: MapPin, label: reality.location || "Earth" },
        { icon: Briefcase, label: reality.industry || reality.category || "Trajectory" },
      ],
      keyEvents: keyEvts,
      realityId: reality.id,
      career: reality.career || reality.name,
      location: reality.location || "Earth",
      skills: reality.skills || [],
    };
  };

  const realityAData = mapRealityToCard(rawRealityA, "Baseline Path", "sage");
  const realityBData = mapRealityToCard(rawRealityB, "Divergent Path", "purple");

  const leftData = isSwapped ? realityBData : realityAData;
  const rightData = isSwapped ? realityAData : realityBData;

  const handleSwap = () => {
    setIsSwapped((prev) => !prev);
  };

  const timeOptions = ["All Time", "2026 - 2030", "Past 5 Years", "Milestones Only"];

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      {/* Top Header of View */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-rule/50">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-surface border border-rule flex items-center justify-center text-accent">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="M7 21h10" />
                <path d="M12 3v18" />
                <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              Comparison view
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Compare different realities and explore what could have been.
          </p>
        </div>

        {/* Time Filter Pill */}
        <div className="relative self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTimeDropdownOpen(!timeDropdownOpen)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[44px] lg:min-h-0 rounded-full bg-surface border border-rule hover:border-accent/40 text-xs font-medium text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus"
          >
            <Clock size={13} className="text-muted" aria-hidden="true" />
            <span>{timeFilter}</span>
            <ChevronDown
              size={12}
              className={`text-muted transition-transform duration-200 ${
                timeDropdownOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {timeDropdownOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-44 rounded-xl bg-card border border-rule shadow-xl p-1.5 z-50">
              {timeOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onTimeFilterChange?.(opt);
                    setTimeDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    timeFilter === opt
                      ? "bg-accent/15 text-accent"
                      : "text-muted hover:text-ink hover:bg-surface"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Row: Side-by-Side Comparison Cards + Insights Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left & Middle: Two Reality Cards with Central VS divider (8 Cols) */}
        <div className="lg:col-span-8 relative min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full relative">
            {/* Reality A Card (or Swapped) */}
            <motion.div
              layout
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 bg-card/90 backdrop-blur-sm border border-rule rounded-2xl p-5 flex flex-col justify-between hover:border-rule/80 transition-colors shadow-lg relative overflow-hidden group"
            >
              <div className="min-w-0">
                {/* Top Header inside Card */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-2/90 border border-rule text-[11px] font-medium tracking-[0.16em] uppercase text-ink/90">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        leftData.badgeColor === "sage" ? "bg-accent" : "bg-purple"
                      }`}
                    />
                    {leftData.badge}
                  </span>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setActiveMenu(activeMenu === "A" ? null : "A")}
                      className="w-11 h-11 lg:w-7 lg:h-7 rounded-lg hover:bg-surface flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
                      aria-label="Reality options"
                    >
                      <MoreVertical size={14} aria-hidden="true" />
                    </button>

                    {activeMenu === "A" && (
                      <div className="absolute right-0 mt-1 w-40 bg-paper border border-rule rounded-xl shadow-xl p-1 z-30 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            navigate(`/universe/${universe?.id || "uni-computer-eng-01"}/reality/${leftData.realityId}`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-ink hover:bg-surface cursor-pointer"
                        >
                          View Reality Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            navigate(`/simulate/${universe?.id || "uni-computer-eng-01"}/${leftData.realityId}`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-ink hover:bg-surface cursor-pointer"
                        >
                          Simulate A Day
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-lg font-bold text-ink tracking-tight">
                  {leftData.title}
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  {leftData.subtitle}
                </p>

                {/* Card Image */}
                <div className="relative w-full h-36 rounded-xl overflow-hidden bg-surface border border-rule/60 my-4">
                  <img
                    src={leftData.image}
                    alt={leftData.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Metadata Row */}
                <div className="space-y-2 text-xs text-muted mb-4">
                  {leftData.meta.map((m, idx) => {
                    const IconComp = m.icon;
                    return (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-muted">
                        <IconComp size={13} className="text-muted shrink-0" aria-hidden="true" />
                        <span className="min-w-0 break-words">{m.label}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Key Events */}
                <div className="pt-3 border-t border-rule/60">
                  <h4 className="text-xs font-semibold text-ink mb-2">Key Events</h4>
                  <div className="space-y-2">
                    {leftData.keyEvents.map((evt, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              leftData.badgeColor === "sage" ? "bg-accent" : "bg-purple"
                            }`}
                          />
                          <span className="text-ink/90 font-medium break-words">{evt.title}</span>
                        </div>
                        <span className="text-muted text-[11px] font-mono shrink-0">{evt.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Central Circular "VS" Badge */}
            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-surface border border-rule/80 items-center justify-center text-[10px] font-bold text-muted pointer-events-none shadow-md">
              VS
            </div>

            {/* Reality B Card (or Swapped) */}
            <motion.div
              layout
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 bg-card/90 backdrop-blur-sm border border-rule rounded-2xl p-5 flex flex-col justify-between hover:border-rule/80 transition-colors shadow-lg relative overflow-hidden group"
            >
              <div className="min-w-0">
                {/* Top Header inside Card */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper-2/90 border border-rule text-[11px] font-medium tracking-[0.16em] uppercase text-ink/90">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        rightData.badgeColor === "sage" ? "bg-accent" : "bg-purple"
                      }`}
                    />
                    {rightData.badge}
                  </span>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setActiveMenu(activeMenu === "B" ? null : "B")}
                      className="w-11 h-11 lg:w-7 lg:h-7 rounded-lg hover:bg-surface flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
                      aria-label="Reality options"
                    >
                      <MoreVertical size={14} aria-hidden="true" />
                    </button>

                    {activeMenu === "B" && (
                      <div className="absolute right-0 mt-1 w-40 bg-paper border border-rule rounded-xl shadow-xl p-1 z-30 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            navigate(`/universe/${universe?.id || "uni-computer-eng-01"}/reality/${rightData.realityId}`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-ink hover:bg-surface cursor-pointer"
                        >
                          View Reality Details
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            navigate(`/simulate/${universe?.id || "uni-computer-eng-01"}/${rightData.realityId}`);
                          }}
                          className="w-full text-left px-2.5 py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-ink hover:bg-surface cursor-pointer"
                        >
                          Simulate A Day
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-lg font-bold text-ink tracking-tight">
                  {rightData.title}
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  {rightData.subtitle}
                </p>

                {/* Card Image */}
                <div className="relative w-full h-36 rounded-xl overflow-hidden bg-surface border border-rule/60 my-4">
                  <img
                    src={rightData.image}
                    alt={rightData.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Metadata Row */}
                <div className="space-y-2 text-xs text-muted mb-4">
                  {rightData.meta.map((m, idx) => {
                    const IconComp = m.icon;
                    return (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-muted">
                        <IconComp size={13} className="text-muted shrink-0" aria-hidden="true" />
                        <span className="min-w-0 break-words">{m.label}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Key Events */}
                <div className="pt-3 border-t border-rule/60">
                  <h4 className="text-xs font-semibold text-ink mb-2">Key Events</h4>
                  <div className="space-y-2">
                    {rightData.keyEvents.map((evt, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              rightData.badgeColor === "sage" ? "bg-accent" : "bg-purple"
                            }`}
                          />
                          <span className="text-ink/90 font-medium break-words">{evt.title}</span>
                        </div>
                        <span className="text-muted text-[11px] font-mono shrink-0">{evt.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Rightmost Column: Comparison Insights (4 Cols) */}
        <div className="lg:col-span-4 min-w-0 bg-card/90 backdrop-blur-sm border border-rule rounded-2xl p-5 flex flex-col justify-between shadow-lg">
          <div className="space-y-5 min-w-0">
            {/* Header: BarChart3 + Title */}
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-ink mb-3">
                <BarChart3 size={14} className="text-accent" aria-hidden="true" />
                <span>Comparison Insights</span>
              </div>

              {/* 3 Metrics: Realities, Similarities, Differences */}
              <div className="grid grid-cols-3 gap-2 text-center py-2 px-1 rounded-xl bg-surface/60 border border-rule/50">
                <div>
                  <p className="text-lg font-bold text-ink">2</p>
                  <p className="text-[11px] text-muted">Realities</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-accent">70%</p>
                  <p className="text-[11px] text-muted">Similarities</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-purple">30%</p>
                  <p className="text-[11px] text-muted">Differences</p>
                </div>
              </div>
            </div>

            {/* Key Differences */}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-2.5">
                <Layers size={13} className="text-accent" aria-hidden="true" />
                <span>Key Differences</span>
              </div>
              <div className="space-y-2 text-xs min-w-0">
                <div className="flex items-center gap-2.5 text-muted min-w-0">
                  <Briefcase size={12} className="text-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">{leftData.career} vs {rightData.career}</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted min-w-0">
                  <MapPin size={12} className="text-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">Location: {leftData.location || "Origin"} vs {rightData.location || "Branch"}</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted min-w-0">
                  <Star size={12} className="text-muted shrink-0" aria-hidden="true" />
                  <span className="truncate">Focus: {leftData.skills?.[0] || "Core"} vs {rightData.skills?.[0] || "Exploration"}</span>
                </div>
              </div>
            </div>

            {/* Common Ground */}
            <div className="pt-3 border-t border-rule/60 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5 text-accent"
                  aria-hidden="true"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                <span>Common Ground</span>
              </div>
              <div className="space-y-2 text-xs min-w-0">
                <div className="flex items-center gap-2 text-muted min-w-0">
                  <Check size={12} className="text-accent shrink-0" aria-hidden="true" />
                  <span className="truncate">Origin: {universe?.originalDecision || "Shared Origin"}</span>
                </div>
                <div className="flex items-center gap-2 text-muted min-w-0">
                  <Check size={12} className="text-accent shrink-0" aria-hidden="true" />
                  <span className="truncate">Sector: {universe?.category || "Multi-Branch Path"}</span>
                </div>
                <div className="flex items-center gap-2 text-muted">
                  <Check size={12} className="text-accent shrink-0" aria-hidden="true" />
                  <span>Speculative Fiction Projection</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Buttons: Swap Realities & Detailed Compare */}
          <div className="pt-4 border-t border-rule/60 mt-4 space-y-2">
            <button
              type="button"
              onClick={handleSwap}
              className="w-full py-2.5 min-h-[44px] lg:min-h-0 px-4 rounded-xl border border-rule hover:border-accent/50 bg-surface hover:bg-surface/80 text-xs font-semibold text-ink flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-focus"
            >
              <ArrowLeftRight size={13} className="text-accent" aria-hidden="true" />
              <span>Swap Realities</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigate(
                  `/compare?universe=${universe?.id || "uni-computer-eng-01"}&a=${leftData.realityId}&b=${rightData.realityId}`
                );
              }}
              className="w-full py-2 min-h-[44px] lg:min-h-0 px-4 rounded-xl border border-accent/40 bg-accent/10 hover:bg-accent/20 text-xs font-semibold text-accent flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm active:scale-[0.98]"
            >
              <ExternalLink size={13} className="text-accent" aria-hidden="true" />
              <span>Compare in Studio</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Timeline Scrubber */}
      <div className="w-full bg-card/60 border border-rule/60 rounded-xl px-4 sm:px-5 py-4 lg:py-3 flex items-center justify-between gap-3 sm:gap-4">
        <span className="text-xs font-mono font-medium text-muted shrink-0">2026</span>

        {/* Timeline track with nodes */}
        <div className="relative flex-1 min-w-0 h-1.5 bg-surface rounded-full flex items-center mx-2">
          {/* Progress fill */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-accent to-purple rounded-full"
            style={{ width: `${activeScrubber}%` }}
          />

          {/* Interactive node: Jul 2026 (sage) */}
          <button
            type="button"
            onClick={() => setActiveScrubber(30)}
            title="Jul 2026: Started at Google / Travel blogging"
            aria-label="Jul 2026 milestone"
            className="absolute left-[30%] -translate-x-1/2 w-11 h-11 lg:w-3.5 lg:h-3.5 flex items-center justify-center cursor-pointer group"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-accent border-2 border-card shadow-sm group-hover:scale-125 transition-transform" />
          </button>

          {/* Interactive node: Dec 2026 (purple) */}
          <button
            type="button"
            onClick={() => setActiveScrubber(70)}
            title="Dec 2026: Published 100+ photos / Promoted"
            aria-label="Dec 2026 milestone"
            className="absolute left-[70%] -translate-x-1/2 w-11 h-11 lg:w-3.5 lg:h-3.5 flex items-center justify-center cursor-pointer group"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-purple border-2 border-card shadow-sm group-hover:scale-125 transition-transform" />
          </button>
        </div>

        <span className="text-xs font-mono font-medium text-muted shrink-0">Present</span>
      </div>
    </div>
  );
}
