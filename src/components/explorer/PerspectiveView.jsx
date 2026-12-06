// src/components/explorer/PerspectiveView.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Layers, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ViewHeader, NoRealities } from "./ViewHeader";
import { LETTERS, matchesCategory, realityImage, filterEventsByTime, eventsOf } from "../../utils/realityUtils";

export function PerspectiveView({ universe, selectedCategory = "All", timeFilter, onTimeFilterChange }) {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const realities = (universe?.realities || [])
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => matchesCategory(r, universe, selectedCategory));

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      <ViewHeader
        icon={Layers}
        title="Perspective view"
        subtitle="Every reality from this universe, side by side."
        timeFilter={timeFilter}
        onTimeFilterChange={onTimeFilterChange}
      />
      {realities.length === 0 ? (
        <NoRealities />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {realities.map(({ r, i }) => {
            const events = filterEventsByTime(eventsOf(r), timeFilter);
            const active = (activeId || realities[0].r.id) === r.id;
            return (
              <motion.div
                key={r.id}
                whileHover={{ y: -3 }}
                onClick={() => setActiveId(r.id)}
                className={`rounded-2xl border p-5 bg-card/80 flex flex-col justify-between cursor-pointer ${
                  active ? "border-accent ring-1 ring-accent" : "border-rule hover:border-rule/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-surface text-muted border-rule">
                      Reality {LETTERS[i] || i + 1}
                      {r.type === "original" ? " · original" : ""}
                    </span>
                    <span className="text-[11px] font-mono text-muted">{events.length} events</span>
                  </div>
                  <h3 className="text-base font-bold text-ink leading-snug">{r.name}</h3>
                  <p className="text-xs text-muted mt-0.5 truncate">
                    {[r.career, r.location].filter(Boolean).join(" • ")}
                  </p>
                  <div className="w-full h-36 rounded-xl overflow-hidden bg-surface border border-rule/50 my-3">
                    <img src={realityImage(r, i)} alt={r.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <p className="text-xs text-muted leading-relaxed line-clamp-3">{r.summary}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(r.skills || []).slice(0, 4).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-md text-[10px] bg-surface border border-rule/50 text-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-rule/50 mt-4 flex items-center justify-between text-xs">
                  <span className="text-muted">{r.industry}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/universe/${universe.id}/reality/${r.id}`);
                    }}
                    className="flex items-center gap-1 text-accent font-semibold hover:underline cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight size={12} aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      <p className="text-[11px] text-center text-muted/70">AI-generated speculative fiction, not prediction.</p>
    </div>
  );
}
