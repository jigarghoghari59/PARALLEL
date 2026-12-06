// src/components/explorer/BranchView.jsx
import React, { useMemo, useState } from "react";
import { GitBranch, ArrowRight, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ViewHeader, NoRealities } from "./ViewHeader";
import { LETTERS, matchesCategory, realityImage, eventsOf } from "../../utils/realityUtils";

export function BranchView({ universe, selectedCategory = "All", timeFilter, onTimeFilterChange }) {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);

  const { rows, byId } = useMemo(() => {
    const realities = universe?.realities || [];
    const byId = new Map(realities.map((r, i) => [r.id, { r, i }]));
    const children = new Map();
    const roots = [];
    realities.forEach((r) => {
      if (r.parentRealityId && byId.has(r.parentRealityId)) {
        children.set(r.parentRealityId, [...(children.get(r.parentRealityId) || []), r]);
      } else roots.push(r);
    });
    const rows = [];
    const walk = (r, depth) => {
      rows.push({ r, depth });
      (children.get(r.id) || []).forEach((c) => walk(c, depth + 1));
    };
    roots.forEach((r) => walk(r, 0));
    return { rows: rows.filter(({ r }) => matchesCategory(r, universe, selectedCategory)), byId };
  }, [universe, selectedCategory]);

  const active = rows.find(({ r }) => r.id === selectedId)?.r || rows[0]?.r;

  const pathOf = (r) => {
    const names = [];
    let cur = r;
    while (cur) {
      names.unshift(cur.name);
      cur = cur.parentRealityId ? byId.get(cur.parentRealityId)?.r : null;
    }
    return [universe.title || "Original decision", ...names];
  };

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      <ViewHeader
        icon={GitBranch}
        title="Branch view"
        subtitle="How each reality branches from the original decision or from another reality."
        timeFilter={timeFilter}
        onTimeFilterChange={onTimeFilterChange}
      />
      {!active ? (
        <NoRealities />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-card/80 border border-rule rounded-2xl p-5 space-y-2">
            {rows.map(({ r, depth }) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                style={{ marginLeft: depth * 24 }}
                className={`w-full text-left p-2.5 rounded-xl border bg-surface/90 flex items-center gap-3 cursor-pointer ${
                  active.id === r.id ? "border-accent ring-1 ring-accent" : "border-rule hover:border-rule/80"
                }`}
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-paper">
                  <img src={realityImage(r, byId.get(r.id).i)} alt="" className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink truncate">{r.name}</p>
                  <p className="text-[11px] text-muted truncate">
                    Reality {LETTERS[byId.get(r.id).i] || byId.get(r.id).i + 1} · {r.type === "original" ? "original" : depth > 0 ? "branch" : "alternative"}
                  </p>
                </div>
              </button>
            ))}
          </div>
          <aside className="lg:col-span-5 bg-card/90 border border-rule rounded-2xl p-5 space-y-3">
            <h3 className="text-xl font-bold text-ink">{active.name}</h3>
            <p className="text-xs text-muted leading-relaxed">{active.summary}</p>
            <div className="text-xs text-muted">
              {active.career} · {active.location} · {eventsOf(active).length} events
            </div>
            <div className="border-t border-rule/50 pt-3 space-y-1.5">
              <p className="text-xs font-semibold text-ink">Branch path</p>
              {pathOf(active).map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-muted">
                  <Check size={11} className="text-accent" aria-hidden="true" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate(`/universe/${universe.id}/reality/${active.id}`)}
              className="w-full py-2.5 rounded-xl border border-rule hover:border-accent/50 bg-surface text-xs font-semibold text-ink flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore this reality</span>
              <ArrowRight size={13} className="text-accent" aria-hidden="true" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
