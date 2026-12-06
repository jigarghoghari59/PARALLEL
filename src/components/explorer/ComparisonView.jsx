// src/components/explorer/ComparisonView.jsx
import React, { useMemo, useState } from "react";
import { Scale, ArrowLeftRight, Briefcase, MapPin, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ViewHeader, NoRealities } from "./ViewHeader";
import { LETTERS, matchesCategory, realityImage, filterEventsByTime, eventsOf, skillOverlap } from "../../utils/realityUtils";

export function ComparisonView({ universe, selectedCategory = "All", timeFilter, onTimeFilterChange }) {
  const navigate = useNavigate();
  const [swapped, setSwapped] = useState(false);

  const pair = useMemo(() => {
    const list = (universe?.realities || [])
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => matchesCategory(r, universe, selectedCategory))
      .slice(0, 2);
    return swapped ? [...list].reverse() : list;
  }, [universe, selectedCategory, swapped]);

  const overlap = pair.length === 2 ? skillOverlap(pair[0].r, pair[1].r) : null;

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      <ViewHeader
        icon={Scale}
        title="Comparison view"
        subtitle="The first two realities of this universe, side by side. Use the Compare page for scored analysis."
        timeFilter={timeFilter}
        onTimeFilterChange={onTimeFilterChange}
      />
      {pair.length < 2 ? (
        <NoRealities message="Two realities are needed to compare. Create or branch another reality first." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {pair.map(({ r, i }) => {
              const events = filterEventsByTime(eventsOf(r), timeFilter).slice(0, 4);
              return (
                <div key={r.id} className="bg-card/90 border border-rule rounded-2xl p-5 flex flex-col gap-3">
                  <span className="w-fit px-3 py-0.5 rounded-full text-xs font-medium border bg-surface text-muted border-rule">
                    Reality {LETTERS[i] || i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-ink">{r.name}</h3>
                    <p className="text-xs text-muted mt-0.5">{r.career}</p>
                  </div>
                  <div className="w-full h-32 rounded-xl overflow-hidden bg-surface border border-rule/60">
                    <img src={realityImage(r, i)} alt={r.name} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div className="space-y-1.5 text-xs text-muted">
                    <div className="flex items-center gap-2"><Briefcase size={13} aria-hidden="true" />{r.industry}</div>
                    <div className="flex items-center gap-2"><MapPin size={13} aria-hidden="true" />{r.location}</div>
                  </div>
                  <div className="pt-3 border-t border-rule/60">
                    <h4 className="text-xs font-semibold text-ink mb-2">Key events</h4>
                    {events.length === 0 && <p className="text-xs text-muted">No events in this time range.</p>}
                    {events.map((e) => (
                      <div key={e.id} className="flex items-center justify-between text-xs py-0.5">
                        <span className="text-ink/90 truncate pr-2">{e.title}</span>
                        <span className="text-muted font-mono text-[11px]">{e.year}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/universe/${universe.id}/reality/${r.id}`)}
                    className="mt-auto py-2 rounded-lg border border-rule hover:border-accent/50 bg-surface text-xs font-medium text-ink cursor-pointer"
                  >
                    View reality details
                  </button>
                </div>
              );
            })}
          </div>
          <aside className="lg:col-span-4 bg-card/90 border border-rule rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-ink mb-2">Skill overlap</h4>
                <p className="text-2xl font-bold text-accent">{overlap.pct}%</p>
                <p className="text-[11px] text-muted">Shared skills ÷ all skills across both realities</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink mb-2">Shared skills</h4>
                {overlap.shared.length === 0 ? (
                  <p className="text-xs text-muted">No skills in common.</p>
                ) : (
                  overlap.shared.map((s) => (
                    <div key={s} className="flex items-center gap-2 text-xs text-muted py-0.5">
                      <Check size={12} className="text-accent" aria-hidden="true" />
                      <span className="capitalize">{s}</span>
                    </div>
                  ))
                )}
              </div>
              <div>
                <h4 className="text-xs font-semibold text-ink mb-2">Differences</h4>
                <p className="text-xs text-muted">Industry: {pair[0].r.industry} vs {pair[1].r.industry}</p>
                <p className="text-xs text-muted mt-1">Location: {pair[0].r.location} vs {pair[1].r.location}</p>
              </div>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSwapped((s) => !s)}
                className="w-full py-2.5 rounded-xl border border-rule hover:border-accent/50 bg-surface text-xs font-semibold text-ink flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeftRight size={13} className="text-accent" aria-hidden="true" />
                <span>Swap realities</span>
              </button>
              <button
                type="button"
                onClick={() => navigate(`/compare?universe=${universe.id}&a=${pair[0].r.id}&b=${pair[1].r.id}`)}
                className="w-full py-2.5 rounded-xl bg-accent text-accent-ink text-xs font-semibold cursor-pointer"
              >
                Open scored comparison
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
