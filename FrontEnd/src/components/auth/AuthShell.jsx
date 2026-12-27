// FrontEnd/src/components/auth/AuthShell.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ParallelLogo } from "../common/ParallelLogo";
import { TimelineFork } from "./TimelineFork";

/**
 * Full-viewport, non-scrolling split layout for /login and /signup.
 * Desktop: 55% left (logo, timeline fork SVG, headline, note) | 1px rule | 45% right (form).
 * Mobile / short screens: single column, compact logo, form only.
 */
export function AuthShell({
  mode = "login",
  headline,
  title,
  formTitle,
  subtitle,
  demoNote,
  children,
  footer,
}) {
  const effectiveHeadline = headline || title || "Pick up where you left off.";
  const effectiveNote = demoNote ?? subtitle ?? "Demo sign-in. Passwords are not stored.";

  return (
    <div className="h-dvh w-full overflow-hidden bg-paper text-ink font-sans flex flex-col lg:flex-row">
      {/* Left column (desktop 55%) */}
      <section
        aria-label="Choose your timeline"
        className="hidden lg:flex lg:w-[55%] h-full flex-col justify-between px-12 xl:px-16 py-8 xl:py-12 [@media(max-height:660px)]:py-6 border-r border-rule bg-paper"
      >
        <div className="shrink-0">
          <Link
            to="/"
            className="inline-flex items-center group focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-md"
          >
            <ParallelLogo size="md" />
          </Link>
        </div>

        <div className="flex flex-col justify-center gap-8 [@media(max-height:660px)]:gap-4 min-h-0">
          {/* Fork SVG — hidden only on very short viewports so headline always fits */}
          <div className="[@media(max-height:540px)]:hidden">
            <TimelineFork active={mode} />
          </div>

          <h1 className="font-syne text-3xl xl:text-5xl [@media(max-height:660px)]:text-3xl font-semibold tracking-tight leading-[1.08] text-ink max-w-[16ch]">
            {effectiveHeadline}
          </h1>
        </div>

        <p className="shrink-0 text-xs text-muted">
          Speculative fiction, not prediction.
        </p>
      </section>

      {/* Right column (desktop 45%, mobile 100%) */}
      <main className="flex-1 lg:w-[45%] h-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-4 [@media(max-height:680px)]:py-3">
        <div className="w-full max-w-[360px] mx-auto lg:mx-0 flex flex-col">
          {/* Mobile / tablet logo */}
          <div className="lg:hidden mb-4 [@media(max-height:680px)]:mb-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center group focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-md"
            >
              <ParallelLogo size="sm" />
            </Link>
          </div>

          {/* Mobile headline + demo label */}
          <div className="mb-5 [@media(max-height:680px)]:mb-3 shrink-0">
            <h2 className="lg:hidden font-syne text-xl sm:text-2xl font-semibold tracking-tight text-ink leading-tight mb-1">
              {effectiveHeadline}
            </h2>
            {(formTitle || title) && (
              <h2 className="hidden lg:block font-syne text-2xl font-semibold tracking-tight text-ink leading-tight">
                {formTitle || title}
              </h2>
            )}
            <p className="text-xs text-muted mt-1 leading-snug">
              {effectiveNote}
            </p>
          </div>

          <div className="w-full">{children}</div>

          {footer && (
            <div className="mt-4 [@media(max-height:680px)]:mt-3 text-xs text-muted">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
