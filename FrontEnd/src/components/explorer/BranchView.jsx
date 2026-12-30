// src/components/explorer/BranchView.jsx
import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitBranch,
  Calendar,
  Compass,
  Tag,
  Check,
  Maximize2,
  ArrowRight,
  ChevronDown,
  Clock,
  ListChecks,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getSubjectImage } from "../../utils/subjectImage";

export function BranchView({
  universe,
  selectedCategory = "All",
  timeFilter = "All Time",
  onTimeFilterChange,
}) {
  const navigate = useNavigate();
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const detailPanelRef = useRef(null);

  // Extract dynamic realities from universe
  const originalReality =
    universe?.realities?.find((r) => r.type === "original" || !r.parentRealityId) ||
    universe?.realities?.[0] ||
    null;
  const altRealities =
    universe?.realities?.filter((r) => r.id !== originalReality?.id) || [];

  // Build branchData dynamically from actual universe data
  const buildBranchData = () => {
    const data = {};

    const rootReality = originalReality || {
      id: "real-software-dev",
      name: "Original Timeline",
      career: "Software Developer",
      location: "San Francisco, CA",
      skills: ["Core Engineering"],
      summary: "Your current reality",
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=85",
    };

    const primaryAlt = altRealities[0] || rootReality;
    const secondaryAlt = altRealities[1] || primaryAlt;

    const makeBranch = (id, realityId, title, subtitle, date, category, image, description, location, path, details) => ({
      id,
      realityId: realityId || rootReality.id,
      title,
      subtitle,
      date,
      category,
      image,
      description,
      meta: [
        { icon: Calendar, label: date },
        { icon: Compass, label: location || "Earth" },
        { icon: Tag, label: category },
      ],
      path,
      details: (details && details.length) ? details.slice(0, 3) : ["Parallel vector", "Unique experiences", "Simulated path"],
    });

    data.original = makeBranch(
      "original",
      rootReality.id,
      rootReality.name || "Original Timeline",
      rootReality.career || "Your baseline reality",
      "Now",
      "Career",
      rootReality.image || getSubjectImage(rootReality, { originalDecision: universe?.originalDecision, category: universe?.category }),
      rootReality.summary || "The baseline reality from which all parallel vectors diverge.",
      rootReality.location,
      ["Original Timeline"],
      rootReality.skills || ["Baseline trajectory", "Known outcomes"]
    );

    data.career = makeBranch(
      "career",
      primaryAlt.id,
      primaryAlt.name || "Divergent Vector",
      primaryAlt.career || "Alternative Path",
      primaryAlt.events?.[0]?.year ? String(primaryAlt.events[0].year) : "Mar 2026",
      primaryAlt.category || "Career",
      primaryAlt.image || getSubjectImage(primaryAlt, { originalDecision: universe?.originalDecision, category: universe?.category }),
      primaryAlt.summary || "A parallel trajectory through alternate choices.",
      primaryAlt.location,
      ["Original Timeline", primaryAlt.name || "Divergent Vector"],
      primaryAlt.skills || ["New skills", "Parallel opportunities"]
    );

    data.travel = makeBranch(
      "travel",
      secondaryAlt.id,
      secondaryAlt.name || "Exploration Branch",
      secondaryAlt.career || "Lifestyle & Discovery",
      secondaryAlt.events?.[0]?.year ? String(secondaryAlt.events[0].year) : "Jul 2027",
      secondaryAlt.category || "Lifestyle",
      secondaryAlt.image || getSubjectImage(secondaryAlt, { originalDecision: universe?.originalDecision, category: universe?.category }),
      secondaryAlt.summary || "Exploring uncharted horizons and creative expression.",
      secondaryAlt.location,
      ["Original Timeline", secondaryAlt.name || "Exploration Branch"],
      secondaryAlt.skills || ["Adaptability", "Broadened perspective"]
    );

    data.education = makeBranch(
      "education",
      primaryAlt.id,
      primaryAlt.events?.[1]?.title || "Advanced Mastery",
      primaryAlt.events?.[1]?.category || "Deep Learning",
      primaryAlt.events?.[1]?.year ? String(primaryAlt.events[1].year) : "Oct 2027",
      "Education",
      primaryAlt.image || getSubjectImage({ ...primaryAlt, name: primaryAlt.events?.[1]?.title || primaryAlt.name }, { originalDecision: universe?.originalDecision, category: "Education" }),
      primaryAlt.events?.[1]?.description || "Advancing into specialized research and higher craft.",
      primaryAlt.location,
      ["Original Timeline", "Mastery Path"],
      primaryAlt.events?.[1]?.skills || ["Deep focus", "Intellectual autonomy"]
    );

    data.different = makeBranch(
      "different",
      rootReality.id,
      rootReality.events?.[1]?.title || "Balanced Rhythm",
      "A peaceful life",
      "2026",
      "Lifestyle",
      rootReality.image || getSubjectImage({ ...rootReality, name: rootReality.events?.[1]?.title || "Balanced Rhythm" }, { originalDecision: universe?.originalDecision, category: "Lifestyle" }),
      "Choosing quiet contentment, simple routines, and intentional everyday peace.",
      rootReality.location,
      ["Original Timeline", "Balanced Rhythm"],
      ["Stress-free environment", "Daily creative hobbies", "Deeper relationships"]
    );

    data.startup = makeBranch(
      "startup",
      primaryAlt.id,
      primaryAlt.events?.[0]?.title || "Venture Initiative",
      "Build your own path...",
      "2030+",
      "Venture",
      primaryAlt.image || getSubjectImage({ ...primaryAlt, name: primaryAlt.events?.[0]?.title || "Venture Initiative" }, { originalDecision: universe?.originalDecision, category: universe?.category }),
      primaryAlt.events?.[0]?.description || "Bootstrapping an initiative into an independent powerhouse.",
      primaryAlt.location,
      ["Original Timeline", primaryAlt.name || "Divergent Vector", "Venture Initiative"],
      primaryAlt.events?.[0]?.skills || ["High leverage", "Ownership"]
    );

    data.google = makeBranch(
      "google",
      rootReality.id,
      rootReality.events?.[0]?.title || "Enterprise Architecture",
      "Join top-tier organization",
      "2030+",
      "Career",
      rootReality.image || getSubjectImage({ ...rootReality, name: rootReality.events?.[0]?.title || "Enterprise Architecture" }, { originalDecision: universe?.originalDecision, category: universe?.category }),
      rootReality.events?.[0]?.description || "Contributing to foundational systems at world-class scale.",
      rootReality.location,
      ["Original Timeline", "Enterprise Architecture"],
      rootReality.events?.[0]?.skills || ["Planetary scale", "Deep engineering"]
    );

    data.japan = makeBranch(
      "japan",
      secondaryAlt.id,
      secondaryAlt.events?.[0]?.title || "Cultural Immersion",
      "Tokyo & Kyoto expedition",
      "2028",
      "Lifestyle",
      secondaryAlt.image || getSubjectImage({ ...secondaryAlt, name: secondaryAlt.events?.[0]?.title || "Cultural Immersion" }, { originalDecision: universe?.originalDecision, category: "Location" }),
      secondaryAlt.events?.[0]?.description || "Submerging into tranquil sanctuaries and hypermodern streets.",
      secondaryAlt.location,
      ["Original Timeline", secondaryAlt.name || "Exploration Branch", "Cultural Immersion"],
      secondaryAlt.events?.[0]?.skills || ["Cultural fluency", "Visual documentation"]
    );

    data.switzerland = makeBranch(
      "switzerland",
      secondaryAlt.id,
      secondaryAlt.events?.[1]?.title || "Alpine Summit",
      "Mountain mindfulness",
      "2028",
      "Lifestyle",
      secondaryAlt.image || getSubjectImage({ ...secondaryAlt, name: secondaryAlt.events?.[1]?.title || "Alpine Summit" }, { originalDecision: universe?.originalDecision, category: "Lifestyle" }),
      secondaryAlt.events?.[1]?.description || "Capturing snow-capped peaks and embracing stillness.",
      secondaryAlt.location,
      ["Original Timeline", secondaryAlt.name || "Exploration Branch", "Alpine Summit"],
      secondaryAlt.events?.[1]?.skills || ["Mindfulness", "Wilderness resilience"]
    );

    if (rootReality.id) data[rootReality.id] = data.original;
    if (primaryAlt.id) data[primaryAlt.id] = data.career;
    if (secondaryAlt.id && secondaryAlt.id !== primaryAlt.id) data[secondaryAlt.id] = data.travel;

    return data;
  };

  const branchData = buildBranchData();
  const rootId = originalReality?.id || "original";

  // Default active branch is first alternative reality, or root
  const [selectedBranchId, setSelectedBranchId] = useState(
    altRealities[0]?.id || rootId
  );

  const handleSelectBranch = (branchId) => {
    setSelectedBranchId(branchId);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      detailPanelRef.current?.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const activeBranch = branchData[selectedBranchId] || branchData[rootId] || {
    id: "original",
    title: "Original Timeline",
    subtitle: "Your baseline reality",
    date: "Now",
    category: "Career",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=85",
    description: "The baseline reality from which all parallel vectors diverge.",
    meta: [
      { icon: Calendar, label: "Present" },
      { icon: Compass, label: "Origin" },
      { icon: Tag, label: "Anchor Reality" },
    ],
    path: ["Original Timeline"],
    details: ["Baseline trajectory", "Full memory retention", "Known outcomes"],
    realityId: originalReality?.id || "real-software-dev",
  };
  const timeOptions = ["All Time", "2026 - 2030", "Past 5 Years", "Milestones Only"];

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-rule/50">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-surface border border-rule flex items-center justify-center text-accent">
              <GitBranch size={16} aria-hidden="true" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              Branch View
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Explore different paths and branches of your alternate realities.
          </p>
        </div>

        {/* Time Filter Pill */}
        <div className="relative self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTimeDropdownOpen(!timeDropdownOpen)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 lg:py-1.5 min-h-[44px] lg:min-h-0 rounded-full bg-surface border border-rule hover:border-accent/40 text-xs font-medium text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus"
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
                  className={`w-full text-left px-3 py-2.5 lg:py-1.5 min-h-[44px] lg:min-h-0 flex items-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${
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

      {/* Main Grid: Branch Graph (7-8 cols) + Detail Panel (4-5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Branch Graph Workspace (7-8 Cols) */}
        <div className="lg:col-span-8 bg-card/80 backdrop-blur-sm border border-rule rounded-2xl p-4 sm:p-6 overflow-x-hidden md:overflow-x-auto md:min-h-[560px] flex items-start md:items-center relative shadow-lg">
          {/* Mobile (<768px) 3-Level Indented Vertical List */}
          <div className="flex flex-col gap-2.5 w-full md:hidden">
            {/* Level 0: Root Node (Original Timeline) */}
            <button
              type="button"
              onClick={() => handleSelectBranch("original")}
              className={`w-full min-h-[44px] text-left p-3 rounded-xl border bg-surface/90 backdrop-blur-md transition-colors cursor-pointer flex items-center gap-3 shadow-md ${
                selectedBranchId === "original"
                  ? "border-accent ring-1 ring-accent"
                  : "border-rule hover:border-rule/80"
              }`}
            >
              <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-paper">
                <img
                  src={branchData.original.image}
                  alt="Original timeline"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-ink truncate leading-tight">
                    {branchData.original.title}
                  </h4>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-accent/20 text-accent border border-accent/40 shrink-0">
                    Now
                  </span>
                </div>
                <p className="text-[11px] text-muted truncate mt-0.5">
                  {branchData.original.subtitle}
                </p>
              </div>
            </button>

            {/* Level 1 Branches */}
            <div className="ml-3 pl-3 border-l border-rule/70 space-y-2.5">
              {/* Branch 1: Career Focus + Level 2 Sub-branches */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleSelectBranch("career")}
                  className={`w-full min-h-[44px] text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                    selectedBranchId === "career"
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.career.image}
                      alt={branchData.career.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted mb-0.5">
                      <span className="font-semibold text-ink truncate">{branchData.career.title}</span>
                      <span className="shrink-0">{branchData.career.date}</span>
                    </div>
                    <p className="text-[11px] text-muted/70 truncate">{branchData.career.subtitle}</p>
                  </div>
                </button>

                {/* Level 2: Career Sub-branches */}
                <div className="ml-3 pl-3 border-l border-rule/60 space-y-2">
                  <button
                    type="button"
                    onClick={() => handleSelectBranch("startup")}
                    className={`w-full min-h-[44px] text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                      selectedBranchId === "startup"
                        ? "border-accent ring-1 ring-accent"
                        : "border-rule hover:border-rule/80"
                    }`}
                  >
                    <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                      <img
                        src={branchData.startup.image}
                        alt="Startup"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink truncate">Startup Founder</p>
                        <span className="text-[11px] text-muted shrink-0">2030+</span>
                      </div>
                      <p className="text-[11px] text-muted truncate">Build your own company...</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectBranch("google")}
                    className={`w-full min-h-[44px] text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                      selectedBranchId === "google"
                        ? "border-accent ring-1 ring-accent"
                        : "border-rule hover:border-rule/80"
                    }`}
                  >
                    <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                      <img
                        src={branchData.google.image}
                        alt="Google"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink truncate">Google SDE</p>
                        <span className="text-[11px] text-muted shrink-0">2030+</span>
                      </div>
                      <p className="text-[11px] text-muted truncate">Join Google</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Branch 2: Travel Branch + Level 2 Sub-branches */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleSelectBranch("travel")}
                  className={`w-full min-h-[44px] text-left p-2.5 rounded-xl border bg-surface/95 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                    selectedBranchId === "travel"
                      ? "border-accent ring-1 ring-accent shadow-[0_0_20px_rgba(200,233,169,0.25)]"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.travel.image}
                      alt={branchData.travel.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-[11px] font-bold text-accent truncate">{branchData.travel.title}</span>
                        <span className="w-1 h-1 rounded-full bg-accent shrink-0" />
                      </div>
                      <span className="text-[11px] text-accent/80 font-medium shrink-0">{branchData.travel.date}</span>
                    </div>
                    <p className="text-[11px] text-muted truncate">{branchData.travel.subtitle}</p>
                  </div>
                </button>

                {/* Level 2: Travel Sub-branches */}
                <div className="ml-3 pl-3 border-l border-accent/40 space-y-2">
                  <button
                    type="button"
                    onClick={() => handleSelectBranch("japan")}
                    className={`w-full min-h-[44px] text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                      selectedBranchId === "japan"
                        ? "border-accent ring-1 ring-accent"
                        : "border-rule hover:border-rule/80"
                    }`}
                  >
                    <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                      <img
                        src={branchData.japan.image}
                        alt="Japan"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink truncate">Japan Trip</p>
                        <span className="text-[11px] text-muted shrink-0">2028</span>
                      </div>
                      <p className="text-[11px] text-muted truncate">Experience Tokyo</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectBranch("switzerland")}
                    className={`w-full min-h-[44px] text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                      selectedBranchId === "switzerland"
                        ? "border-accent ring-1 ring-accent"
                        : "border-rule hover:border-rule/80"
                    }`}
                  >
                    <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                      <img
                        src={branchData.switzerland.image}
                        alt="Switzerland"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-ink truncate">Switzerland</p>
                        <span className="text-[11px] text-muted shrink-0">2028</span>
                      </div>
                      <p className="text-[11px] text-muted truncate">Alpine adventures</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Branch 3: Education Path */}
              <button
                type="button"
                onClick={() => handleSelectBranch("education")}
                className={`w-full min-h-[44px] text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "education"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.education.image}
                    alt="Education"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-ink truncate">Education Path</p>
                    <span className="text-[11px] text-muted shrink-0">Oct 2027</span>
                  </div>
                  <p className="text-[11px] text-muted/70 truncate">Higher Studies Abroad</p>
                </div>
              </button>

              {/* Branch 4: Different Life */}
              <button
                type="button"
                onClick={() => handleSelectBranch("different")}
                className={`w-full min-h-[44px] text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "different"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.different.image}
                    alt="Different Life"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-ink truncate">Different Life</p>
                    <span className="text-[11px] text-muted shrink-0">2026</span>
                  </div>
                  <p className="text-[11px] text-muted/70 truncate">A peaceful life</p>
                </div>
              </button>
            </div>
          </div>

          {/* Tree Layout Structure (>=768px) */}
          <div className="hidden md:flex relative min-w-[620px] w-full items-center justify-start gap-12 sm:gap-14 py-4">
            {/* SVG Connecting Bezier Paths */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 1 }}
            >
              {/* Curve from Original to Junction */}
              {/* Curves from Junction (X=190, Y=255) to level 1 branches */}
              {/* Branch 1 (Career): Y=85 */}
              <path
                d="M 195 255 C 220 255, 220 85, 245 85"
                fill="none"
                stroke="var(--color-rule)"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              {/* Branch 2 (Travel): Y=255 */}
              <path
                d="M 195 255 L 245 255"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="2"
              />
              {/* Branch 3 (Education): Y=395 */}
              <path
                d="M 195 255 C 220 255, 220 395, 245 395"
                fill="none"
                stroke="var(--color-rule)"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />
              {/* Branch 4 (Different Life): Y=485 */}
              <path
                d="M 195 255 C 220 255, 220 485, 245 485"
                fill="none"
                stroke="var(--color-rule)"
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />

              {/* Sub-curves from Career Focus (X=400, Y=85) to Startup (Y=50) & Google (Y=120) */}
              <path
                d="M 400 85 C 420 85, 420 50, 440 50"
                fill="none"
                stroke="var(--color-rule)"
                strokeWidth="1.5"
              />
              <path
                d="M 400 85 C 420 85, 420 120, 440 120"
                fill="none"
                stroke="var(--color-rule)"
                strokeWidth="1.5"
              />

              {/* Sub-curves from Travel Branch (X=400, Y=255) to Japan (Y=220) & Switzerland (Y=290) */}
              <path
                d="M 400 255 C 420 255, 420 220, 440 220"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="1.5"
                opacity="0.8"
              />
              <path
                d="M 400 255 C 420 255, 420 290, 440 290"
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="1.5"
                opacity="0.8"
              />
            </svg>

            {/* Column 0: Root Node (Original Timeline) */}
            <div className="relative z-10 shrink-0 w-[170px]">
              <button
                type="button"
                onClick={() => handleSelectBranch("original")}
                className={`w-full text-left p-3 rounded-xl border bg-surface/90 backdrop-blur-md transition-colors cursor-pointer group shadow-md ${
                  selectedBranchId === "original"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-full h-14 rounded-lg overflow-hidden mb-2 bg-paper relative">
                  <img
                    src={branchData.original.image}
                    alt="Original timeline"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-xs font-bold text-ink truncate leading-tight">
                  {branchData.original.title}
                </h4>
                <p className="text-[11px] text-muted truncate mt-0.5">
                  {branchData.original.subtitle}
                </p>
                <div className="mt-2">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-accent/20 text-accent border border-accent/40">
                    Now
                  </span>
                </div>
              </button>

              {/* Glowing Junction Dot */}
              <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent border-2 border-paper shadow-[0_0_10px_rgba(200,233,169,0.8)] z-20" />
            </div>

            {/* Column 1: Intermediate Divergent Branches */}
            <div className="relative z-10 shrink-0 flex flex-col gap-4 w-[160px] pl-4">
              {/* Branch 1: Career Focus */}
              <button
                type="button"
                onClick={() => handleSelectBranch("career")}
                className={`w-full text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "career"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.career.image}
                    alt={branchData.career.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] text-muted mb-0.5">
                    <span className="font-semibold text-ink truncate">{branchData.career.title}</span>
                  </div>
                  <p className="text-[11px] text-muted truncate">{branchData.career.date}</p>
                  <p className="text-[11px] text-muted/70 truncate">{branchData.career.subtitle}</p>
                </div>
              </button>

              {/* Branch 2: Travel Branch (Active Glow!) */}
              <button
                type="button"
                onClick={() => handleSelectBranch("travel")}
                className={`w-full text-left p-2.5 rounded-xl border bg-surface/95 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "travel"
                    ? "border-accent ring-1 ring-accent shadow-[0_0_20px_rgba(200,233,169,0.25)]"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.travel.image}
                    alt={branchData.travel.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-bold text-accent truncate">{branchData.travel.title}</span>
                    <span className="w-1 h-1 rounded-full bg-accent shrink-0" />
                  </div>
                  <p className="text-[11px] text-accent/80 font-medium truncate">{branchData.travel.date}</p>
                  <p className="text-[11px] text-muted truncate">{branchData.travel.subtitle}</p>
                </div>
              </button>

              {/* Branch 3: Education Path */}
              <button
                type="button"
                onClick={() => handleSelectBranch("education")}
                className={`w-full text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "education"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.education.image}
                    alt="Education"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-ink truncate">Education Path</p>
                  <p className="text-[11px] text-muted truncate">Oct 2027</p>
                  <p className="text-[11px] text-muted/70 truncate">Higher Studies Abroad</p>
                </div>
              </button>

              {/* Branch 4: Different Life */}
              <button
                type="button"
                onClick={() => handleSelectBranch("different")}
                className={`w-full text-left p-2.5 rounded-xl border bg-surface/90 backdrop-blur-sm transition-colors cursor-pointer flex items-center gap-2.5 ${
                  selectedBranchId === "different"
                    ? "border-accent ring-1 ring-accent"
                    : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img
                    src={branchData.different.image}
                    alt="Different Life"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-ink truncate">Different Life</p>
                  <p className="text-[11px] text-muted truncate">2026</p>
                  <p className="text-[11px] text-muted/70 truncate">A peaceful life</p>
                </div>
              </button>
            </div>

            {/* Column 2: Sub-Branches */}
            <div className="relative z-10 shrink-0 flex flex-col justify-between h-[480px] w-[170px] pl-4">
              {/* Top Sub-branches for Career */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleSelectBranch("startup")}
                  className={`w-full text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    selectedBranchId === "startup"
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.startup.image}
                      alt="Startup"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold text-ink truncate">Startup Founder</p>
                      <span className="text-[11px] text-muted">2030+</span>
                    </div>
                    <p className="text-[11px] text-muted truncate">Build your own company...</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectBranch("google")}
                  className={`w-full text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    selectedBranchId === "google"
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.google.image}
                      alt="Google"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold text-ink truncate">Google SDE</p>
                      <span className="text-[11px] text-muted">2030+</span>
                    </div>
                    <p className="text-[11px] text-muted truncate">Join Google</p>
                  </div>
                </button>
              </div>

              {/* Middle Sub-branches for Travel */}
              <div className="space-y-2 py-4">
                <button
                  type="button"
                  onClick={() => handleSelectBranch("japan")}
                  className={`w-full text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    selectedBranchId === "japan"
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.japan.image}
                      alt="Japan"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold text-ink truncate">Japan Trip</p>
                      <span className="text-[11px] text-muted">2028</span>
                    </div>
                    <p className="text-[11px] text-muted truncate">Experience Tokyo</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectBranch("switzerland")}
                  className={`w-full text-left p-2 rounded-lg border bg-surface/80 text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    selectedBranchId === "switzerland"
                      ? "border-accent ring-1 ring-accent"
                      : "border-rule hover:border-rule/80"
                  }`}
                >
                  <div className="w-8 h-8 rounded overflow-hidden shrink-0 bg-paper">
                    <img
                      src={branchData.switzerland.image}
                      alt="Switzerland"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold text-ink truncate">Switzerland</p>
                      <span className="text-[11px] text-muted">2028</span>
                    </div>
                    <p className="text-[11px] text-muted truncate">Alpine adventures</p>
                  </div>
                </button>
              </div>

              {/* Bottom empty placeholder spacer to keep visual alignment */}
              <div className="h-10" />
            </div>
          </div>
        </div>

        {/* Right Detail Panel matching Image 2 (4 Cols) */}
        <div ref={detailPanelRef} className="lg:col-span-4 scroll-mt-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeBranch.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-card/90 backdrop-blur-sm border border-rule rounded-2xl p-5 flex flex-col justify-between shadow-lg"
            >
              <div>
                {/* Large Image Preview with Expand Button */}
                <div className="relative w-full h-48 rounded-xl overflow-hidden bg-surface border border-rule/60 mb-4 group">
                  <img
                    src={activeBranch.image}
                    alt={activeBranch.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewModalOpen(true)}
                    className="absolute top-2.5 right-2.5 w-11 h-11 lg:w-7 lg:h-7 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                    aria-label="Expand image preview"
                  >
                    <Maximize2 size={13} aria-hidden="true" />
                  </button>
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent pointer-events-none" />
                </div>

              {/* Active Branch Badge */}
              <div className="mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.8 rounded-full text-xs font-semibold bg-accent/15 text-accent border border-accent/40">
                  Active Branch
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="text-xl font-bold text-ink tracking-tight">
                {activeBranch.title}
              </h3>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                {activeBranch.description}
              </p>

              {/* Meta Badges */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted py-3 my-2 border-y border-rule/50">
                {activeBranch.meta.map((m, idx) => {
                  const Icon = m.icon;
                  return (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-muted">
                      <Icon size={12} className="text-muted" aria-hidden="true" />
                      <span>{m.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Branch Path Indicators */}
              <div className="py-2 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <GitBranch size={13} className="text-accent" aria-hidden="true" />
                  <span>Branch Path</span>
                </div>
                <div className="space-y-1.5 pl-1">
                  {activeBranch.path.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          idx === 0
                            ? "bg-accent"
                            : idx === 1
                            ? "bg-accent"
                            : "bg-muted/60"
                        }`}
                      />
                      <span className={idx === 1 ? "text-ink font-semibold" : "text-muted"}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Details with Checkmarks */}
              <div className="pt-3 border-t border-rule/50 mt-2 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <ListChecks size={13} className="text-accent" aria-hidden="true" />
                  <span>Key Details</span>
                </div>
                <div className="space-y-1.5">
                  {activeBranch.details.map((detail, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-muted">
                      <Check size={12} className="text-accent shrink-0" aria-hidden="true" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="pt-4 border-t border-rule/60 mt-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  navigate(
                    `/universe/${universe?.id || "uni-computer-eng-01"}/reality/${activeBranch.realityId || activeBranch.id}`
                  );
                }}
                className="w-full py-3 min-h-[44px] lg:py-2.5 lg:min-h-0 px-4 rounded-xl border border-rule hover:border-accent/50 bg-surface hover:bg-surface/80 text-xs font-semibold text-ink flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span>Explore this branch</span>
                <ArrowRight size={13} className="text-accent" aria-hidden="true" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate(
                      `/simulate/${universe?.id || "uni-computer-eng-01"}/${activeBranch.realityId || activeBranch.id}`
                    );
                  }}
                  className="py-3 min-h-[44px] lg:py-2 lg:min-h-0 px-3 rounded-xl border border-rule hover:border-accent/40 bg-surface text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer text-center"
                >
                  Simulate Day
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate(
                      `/compare?universe=${universe?.id || "uni-computer-eng-01"}&a=${rootId}&b=${activeBranch.realityId || activeBranch.id}`
                    );
                  }}
                  className="py-3 min-h-[44px] lg:py-2 lg:min-h-0 px-3 rounded-xl border border-rule hover:border-accent/40 bg-surface text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer text-center"
                >
                  Compare
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        </div>
      </div>

      {/* Modal for Full Image Expansion */}
      {previewModalOpen && (
        <div
          onClick={() => setPreviewModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-2xl overflow-hidden border border-rule bg-card p-2"
          >
            <img
              src={activeBranch.image}
              alt={activeBranch.title}
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
