// src/pages/Legal.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, Lock, ArrowLeft } from "lucide-react";

export default function Legal() {
  return (
    <div className="relative w-full max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 py-10 select-none">
      <div className="relative z-10 flex flex-col gap-6">
        {/* Navigation back */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-xs text-muted hover:text-ink transition-colors w-fit focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        {/* Header pill & Title */}
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-rule w-fit shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="text-xs font-medium text-ink">Legal &amp; Privacy Notice</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Disclaimer &amp; Privacy
          </h1>
          <p className="text-xs sm:text-sm text-muted max-w-xl leading-relaxed">
            Essential notices regarding AI-generated speculative simulations and data handling in PARALLEL.
          </p>
        </div>

        {/* Disclaimer Section */}
        <section className="rounded-card bg-card border border-rule p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-2.5 mb-3 text-ink">
            <ShieldAlert size={18} className="text-accent shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold tracking-tight">Disclaimer</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted leading-relaxed break-words">
            PARALLEL generates speculative fiction. Results are not predictions, advice or guarantees, and must not be used for medical, legal, financial or major life decisions.
          </p>
        </section>

        {/* Privacy Section */}
        <section className="rounded-card bg-card border border-rule p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-2.5 mb-3 text-ink">
            <Lock size={18} className="text-accent shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold tracking-tight">Privacy</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted leading-relaxed break-words">
            Text you enter is sent to our server and then to Google's Gemini API to generate results. No account is required. Your universes are stored only in your own browser (localStorage) and are not stored on our server. Clearing browser data deletes them. We do not use advertising trackers. Connect with us on GitHub (github.com/jigarghoghari59) or Discord (discord.gg/ngcxtrhuF2).
          </p>
        </section>
      </div>
    </div>
  );
}
