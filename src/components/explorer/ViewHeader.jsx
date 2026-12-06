// src/components/explorer/ViewHeader.jsx
import React, { useState } from "react";
import { ChevronDown, Clock } from "lucide-react";
import { TIME_OPTIONS } from "../../utils/realityUtils";

export function ViewHeader({ icon: Icon, title, subtitle, timeFilter, onTimeFilterChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-rule/50">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-surface border border-rule flex items-center justify-center text-accent">
            <Icon size={16} aria-hidden="true" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">{title}</h2>
        </div>
        <p className="text-xs sm:text-sm text-muted mt-1">{subtitle}</p>
      </div>
      {onTimeFilterChange && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-haspopup="listbox"
            aria-expanded={open}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-rule hover:border-accent/40 text-xs font-medium text-ink transition-colors cursor-pointer"
          >
            <Clock size={13} className="text-muted" aria-hidden="true" />
            <span>{timeFilter}</span>
            <ChevronDown size={12} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {open && (
            <div role="listbox" className="absolute right-0 mt-1.5 w-44 rounded-xl bg-card border border-rule shadow-xl p-1.5 z-50">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={timeFilter === opt}
                  onClick={() => {
                    onTimeFilterChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    timeFilter === opt ? "bg-accent/15 text-accent" : "text-muted hover:text-ink hover:bg-surface"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function NoRealities({ message = "No realities match the current filters." }) {
  return (
    <div className="rounded-card border border-rule bg-card p-10 text-center text-xs text-muted">{message}</div>
  );
}
