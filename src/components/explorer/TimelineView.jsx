// src/components/explorer/TimelineView.jsx
import React, { useMemo, useState } from "react";
import { Clock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ViewHeader, NoRealities } from "./ViewHeader";
import { LETTERS, matchesCategory, filterEventsByTime, eventsOf } from "../../utils/realityUtils";

export function TimelineView({ universe, selectedCategory = "All", timeFilter, onTimeFilterChange }) {
  const navigate = useNavigate();
  const [selectedKey, setSelectedKey] = useState(null);

  const items = useMemo(() => {
    const list = [];
    (universe?.realities || []).forEach((r, i) => {
      if (!matchesCategory(r, universe, selectedCategory)) return;
      filterEventsByTime(eventsOf(r), timeFilter).forEach((e) => list.push({ key: `${r.id}:${e.id}`, reality: r, letter: LETTERS[i] || i + 1, event: e }));
    });
    return list.sort((a, b) => a.event.year - b.event.year);
  }, [universe, selectedCategory, timeFilter]);

  const active = items.find((x) => x.key === selectedKey) || items[0];

  return (
    <div className="w-full flex flex-col gap-6 select-none">
      <ViewHeader
        icon={Clock}
        title="Timeline"
        subtitle="Every event across this universe's realities, in chronological order."
        timeFilter={timeFilter}
        onTimeFilterChange={onTimeFilterChange}
      />
      {items.length === 0 ? (
        <NoRealities message="No events match the current filters." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <ol className="lg:col-span-8 bg-card/80 border border-rule rounded-2xl p-5 space-y-3">
            {items.map((it) => {
              const sel = it.key === active.key;
              return (
                <li key={it.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedKey(it.key)}
                    className={`w-full text-left p-3.5 rounded-xl border bg-surface/90 flex items-center justify-between gap-4 cursor-pointer ${
                      sel ? "border-accent ring-1 ring-accent" : "border-rule hover:border-rule/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 text-[11px]">
                        <span className="font-mono text-muted">{it.event.year}</span>
                        <span className="font-semibold text-accent">{it.event.category}</span>
                        <span className="text-muted">Reality {it.letter}</span>
                      </div>
                      <h4 className="text-sm font-bold text-ink truncate">{it.event.title}</h4>
                      <p className="text-xs text-muted truncate mt-0.5">{it.event.description}</p>
                    </div>
                    <ArrowRight size={13} className="text-muted shrink-0" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
          <aside className="lg:col-span-4 bg-card/90 border border-rule rounded-2xl p-5 space-y-3">
            <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-surface text-muted border border-rule">
              Reality {active.letter}
            </span>
            <h3 className="text-xl font-bold text-ink">{active.event.title}</h3>
            <p className="text-xs text-muted leading-relaxed">{active.event.description}</p>
            {active.event.consequences && (
              <p className="text-xs text-muted border-t border-rule/50 pt-3">
                <span className="font-semibold text-ink">Consequence: </span>
                {active.event.consequences}
              </p>
            )}
            <p className="text-xs text-muted border-t border-rule/50 pt-3">
              {active.reality.name} · {active.reality.career}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/universe/${universe.id}/reality/${active.reality.id}`)}
              className="w-full py-2.5 rounded-xl border border-rule hover:border-accent/50 bg-surface text-xs font-semibold text-ink flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>View full details</span>
              <ArrowRight size={13} className="text-accent" aria-hidden="true" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
