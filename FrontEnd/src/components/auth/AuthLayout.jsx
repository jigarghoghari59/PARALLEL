// FrontEnd/src/components/auth/AuthLayout.jsx
import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ParallelLogo } from "../common/ParallelLogo";
import { EarthAndMoon } from "../landing/EarthAndMoon";
import { TimelineDivergence } from "./TimelineDivergence";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

const HEADLINES = {
  login: "Pick up where you left off.",
  signup: "Start a new timeline.",
};

export function AuthLayout() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTallEnough = useMediaQuery("(min-height: 640px)");

  const mode = location.pathname === "/signup" ? "signup" : "login";
  const isLogin = mode === "login";
  const show3D = isDesktop && isTallEnough && !prefersReducedMotion;
  const shouldAnimate = !prefersReducedMotion && isTallEnough;

  return (
    <div className="h-dvh w-full overflow-hidden bg-paper text-ink font-sans flex flex-col lg:flex-row">
      {/* LEFT PANEL (58% on desktop): "the moment of divergence" */}
      <section
        aria-label="The moment of divergence"
        className="hidden lg:flex lg:w-[58%] h-full relative flex-col justify-between overflow-hidden border-r border-rule bg-paper"
      >
        {/* 3D Earth & Moon backdrop (stays mounted across /login <-> /signup; skipped on mobile/short/reduced-motion) */}
        {show3D && (
          <div className="absolute inset-0 z-0 opacity-90 pointer-events-none">
            <EarthAndMoon
              mouseInteractive={false}
              cameraDistance={3.35}
              earthRotationSpeed={0.00055}
              moonOrbitSpeed={0.004}
              starCount={2400}
              cloudOpacity={0.28}
            />
          </div>
        )}

        {/* Dark contrast scrim only behind headline/edges — no blue glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,5,5,0.86) 0%, rgba(5,5,5,0.34) 38%, rgba(5,5,5,0.12) 68%, rgba(5,5,5,0.68) 100%)",
          }}
        />

        {/* Large divergence SVG starting at Earth's horizon */}
        <div className="absolute inset-0 z-[2] pointer-events-none">
          <TimelineDivergence mode={mode} animate={shouldAnimate} />
        </div>

        {/* Top bar: Official two-ring Parallel logo */}
        <div className="relative z-10 px-10 xl:px-14 pt-8 [@media(max-height:660px)]:pt-5 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center group focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-md"
          >
            <ParallelLogo size="md" />
          </Link>
        </div>

        {/* Large .font-syne headline (crossfades smoothly on route switch) */}
        <div className="relative z-10 px-10 xl:px-14 mb-auto mt-8 [@media(max-height:700px)]:mt-4">
          <AnimatePresence mode="wait">
            <motion.h1
              key={mode}
              initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldAnimate ? { opacity: 0, y: -8 } : undefined}
              transition={{ duration: shouldAnimate ? 0.28 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="font-syne font-semibold tracking-tight leading-[1.04] text-ink max-w-[13ch]"
              style={{ fontSize: "clamp(2.5rem, 4.1vw, 4.75rem)" }}
            >
              {HEADLINES[mode]}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Bottom-left speculative fiction note */}
        <div className="relative z-10 px-10 xl:px-14 pb-5 shrink-0">
          <p className="text-[11px] text-muted/85">
            Speculative fiction, not prediction.
          </p>
        </div>
      </section>

      {/* RIGHT PANEL (42% on desktop, 100% on mobile) */}
      <main className="relative flex-1 lg:w-[42%] h-full overflow-hidden flex items-center justify-center px-6 sm:px-10 lg:px-12 bg-paper">
        {/* Cropped faint two-ring logo watermark (4% opacity) at bottom-right */}
        <svg
          viewBox="0 0 40 24"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-16 -right-24 w-[440px] max-w-none h-auto text-ink opacity-[0.04]"
        >
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="28" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.6" fill="#C8E9A9" />
          <circle cx="28" cy="12" r="2.6" fill="#9678C9" />
        </svg>

        <motion.div
          initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldAnimate ? 0.42 : 0,
            delay: shouldAnimate ? 0.25 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative z-10 w-full max-w-[400px] flex flex-col"
        >
          {/* Mobile / tablet logo */}
          <div className="lg:hidden mb-4 [@media(max-height:680px)]:mb-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center group focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-md"
            >
              <ParallelLogo size="sm" />
            </Link>
          </div>

          {/* Mobile headline */}
          <h1 className="lg:hidden font-syne text-2xl font-semibold tracking-tight text-ink leading-tight mb-3 [@media(max-height:680px)]:mb-2 shrink-0">
            {HEADLINES[mode]}
          </h1>

          {/* Segmented Sign in / Create account switch with sliding indicator */}
          <nav
            aria-label="Choose timeline mode"
            className="grid grid-cols-2 p-1 rounded-full bg-surface border border-rule mb-5 [@media(max-height:680px)]:mb-3 shrink-0"
          >
            <Link
              to="/login"
              aria-current={isLogin ? "page" : undefined}
              className={`relative text-center py-2 [@media(max-height:680px)]:py-1.5 rounded-full text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-focus ${
                isLogin ? "text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              {isLogin && (
                <motion.span
                  layoutId="authModeSwitch"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 rounded-full bg-accent"
                />
              )}
              <span className="relative z-10">Sign in</span>
            </Link>
            <Link
              to="/signup"
              aria-current={!isLogin ? "page" : undefined}
              className={`relative text-center py-2 [@media(max-height:680px)]:py-1.5 rounded-full text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-focus ${
                !isLogin ? "text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              {!isLogin && (
                <motion.span
                  layoutId="authModeSwitch"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 rounded-full bg-purple"
                />
              )}
              <span className="relative z-10">Create account</span>
            </Link>
          </nav>

          {/* Subtle demo sign-in label */}
          <p className="text-xs text-muted mb-4 [@media(max-height:680px)]:mb-2.5 shrink-0">
            Demo sign-in. Passwords are never stored.
          </p>

          {/* Active route form rendered via Outlet */}
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
