/**
 * ============================================================================
 *  MultiverseLoader.jsx  —  PARALLEL ("Weaving multiverse") loading animation
 * ============================================================================
 *
 *  WHERE THIS FILE BELONGS
 *  -----------------------
 *  Save as:   src/components/loaders/MultiverseLoader.jsx
 *  Used on:   the "Create reality" page, replacing the current
 *             "Weaving multiverse" overlay (the one that shows while the
 *             Gemini request is running).
 *
 *  DEPENDENCY
 *  ----------
 *  framer-motion only (already part of the PARALLEL stack).
 *  If it is missing:   npm install framer-motion
 *  No CSS file and no Tailwind classes are needed: all styles are inline, so
 *  nothing else in the project is touched. Font is inherited from the app.
 *
 *  HOW TO USE (in the Create reality page / component)
 *  ---------------------------------------------------
 *    import MultiverseLoader from "../components/loaders/MultiverseLoader";
 *
 *    const [isGenerating, setIsGenerating] = useState(false);
 *
 *    async function handleGenerate() {
 *      setIsGenerating(true);              // overlay fades in
 *      try {
 *        const data = await generateRealities(payload);   // your Gemini call
 *        // ...save result, navigate to results...
 *      } catch (err) {
 *        // ...show error toast...
 *      } finally {
 *        setIsGenerating(false);           // overlay fades out (also on error)
 *      }
 *    }
 *
 *    return (
 *      <>
 *        {/* ...existing page... *\/}
 *        <MultiverseLoader isLoading={isGenerating} branches={realityCount} />
 *      </>
 *    );
 *
 *  PROPS
 *  -----
 *  isLoading    boolean  Show / hide. Tie it to the REAL request state.
 *  branches     1–4      "Number of alternate realities" the user picked.
 *                        The animation grows exactly that many branches.
 *  title        string   Default "Weaving multiverse"
 *  description  string   Default text under the title
 *  offsetTop    number   Px kept clear for the navbar (default 62) so the
 *                        navbar stays visible and clickable like today.
 *  zIndex       number   Default 40. Keep the navbar's z-index above this.
 *
 *  DESIGN NOTES
 *  ------------
 *  - The loader is indeterminate on purpose: no fake percentage. It stays
 *    until `isLoading` becomes false, however long the API takes.
 *  - Only transform / opacity / SVG stroke + radius are animated.
 *  - prefers-reduced-motion: shows a calm static tree, text only cross-fades.
 *  - Colours: near-black + sage #C8E9A9 (same as the site).
 * ============================================================================
 */

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ----------------------------- tokens ----------------------------------- */

const SAGE = "#C8E9A9";
const CYCLE = 4.2; // seconds for one "branch → grow → retract" loop
const EASE_IN_OUT = [0.65, 0, 0.35, 1];
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];

const DEFAULT_DESCRIPTION =
  "Calculating divergent life pathways, milestones, and turning points. This typically takes 15 to 30 seconds.";

const PHASES = [
  "Opening timeline gateway…",
  "Branching your decision…",
  "Simulating divergent outcomes…",
  "Placing milestones and turning points…",
  "Stitching realities together…",
];

/* ----------------------------- geometry --------------------------------- */

const C = 120; // centre of the 240 x 240 viewBox
const R_NODE = 66; // distance of each reality node from the core
const R_CTRL = 34; // curve control distance
const f = (n) => n.toFixed(2);

function buildBranches(count) {
  const n = Math.min(4, Math.max(1, Math.round(Number(count)) || 4));
  const startDeg = n === 4 ? -45 : -90;

  return Array.from({ length: n }, (_, i) => {
    const a = ((startDeg + (360 / n) * i) * Math.PI) / 180;
    const bend = i % 2 === 0 ? 0.38 : -0.38;

    const ex = C + R_NODE * Math.cos(a);
    const ey = C + R_NODE * Math.sin(a);
    const qx = C + R_CTRL * Math.cos(a + bend);
    const qy = C + R_CTRL * Math.sin(a + bend);

    // point on the curve (t = 0.55) where a small twig splits off
    const t = 0.55;
    const u = 1 - t;
    const mx = u * u * C + 2 * u * t * qx + t * t * ex;
    const my = u * u * C + 2 * u * t * qy + t * t * ey;
    const ta = a + (i % 2 === 0 ? -0.75 : 0.75);
    const tx = mx + 19 * Math.cos(ta);
    const ty = my + 19 * Math.sin(ta);

    return {
      id: i,
      d: `M${C} ${C} Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`,
      twig: `M${f(mx)} ${f(my)} L${f(tx)} ${f(ty)}`,
      ex,
      ey,
      tx,
      ty,
      delay: i * 0.16,
    };
  });
}

/* ----------------------------- the artwork ------------------------------ */

function Tree({ branches, reduce }) {
  const stroke = {
    stroke: SAGE,
    strokeWidth: 1.6,
    strokeLinecap: "round",
    fill: "none",
  };

  return (
    <svg
      viewBox="0 0 240 240"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      <defs>
        <radialGradient id="pl-glow">
          <stop offset="0%" stopColor={SAGE} stopOpacity="0.22" />
          <stop offset="100%" stopColor={SAGE} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* faint orbit the nodes sit on */}
      <circle
        cx={C}
        cy={C}
        r={R_NODE}
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1"
        strokeDasharray="2 6"
      />

      {/* soft light behind the core (one controlled glow) */}
      <motion.circle
        cx={C}
        cy={C}
        r="38"
        fill="url(#pl-glow)"
        animate={reduce ? undefined : { opacity: [0.55, 1, 0.55] }}
        transition={{ duration: CYCLE / 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {branches.map((b) =>
        reduce ? (
          <g key={b.id}>
            <path d={b.d} {...stroke} opacity="0.9" />
            <path d={b.twig} {...stroke} strokeWidth="1.2" opacity="0.6" />
            <circle cx={b.ex} cy={b.ey} r="8" fill="none" stroke={SAGE} opacity="0.3" />
            <circle cx={b.ex} cy={b.ey} r="4.5" fill={SAGE} />
            <circle cx={b.tx} cy={b.ty} r="2.2" fill={SAGE} opacity="0.7" />
          </g>
        ) : (
          <g key={b.id}>
            {/* main branch grows out of the core, then retracts back into it */}
            <motion.path
              d={b.d}
              {...stroke}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: [0, 1, 1, 0, 0], opacity: [0, 1, 1, 1, 0] }}
              transition={{
                duration: CYCLE,
                delay: b.delay,
                repeat: Infinity,
                ease: EASE_IN_OUT,
                times: [0, 0.3, 0.74, 0.9, 1],
              }}
            />
            {/* twig */}
            <motion.path
              d={b.twig}
              {...stroke}
              strokeWidth={1.2}
              initial={{ pathLength: 0, opacity: 0.6 }}
              animate={{ pathLength: [0, 0, 1, 1, 0, 0] }}
              transition={{
                duration: CYCLE,
                delay: b.delay,
                repeat: Infinity,
                ease: EASE_IN_OUT,
                times: [0, 0.3, 0.46, 0.7, 0.84, 1],
              }}
              style={{ opacity: 0.6 }}
            />
            <motion.circle
              cx={b.tx}
              cy={b.ty}
              fill={SAGE}
              initial={{ r: 0 }}
              animate={{ r: [0, 0, 2.2, 2.2, 0, 0] }}
              transition={{
                duration: CYCLE,
                delay: b.delay,
                repeat: Infinity,
                ease: EASE_IN_OUT,
                times: [0, 0.4, 0.5, 0.7, 0.84, 1],
              }}
              style={{ opacity: 0.7 }}
            />
            {/* reality node */}
            <motion.circle
              cx={b.ex}
              cy={b.ey}
              fill="none"
              stroke={SAGE}
              strokeWidth="1"
              initial={{ r: 0 }}
              animate={{ r: [0, 0, 8, 8, 0, 0] }}
              transition={{
                duration: CYCLE,
                delay: b.delay,
                repeat: Infinity,
                ease: EASE_IN_OUT,
                times: [0, 0.3, 0.46, 0.7, 0.84, 1],
              }}
              style={{ opacity: 0.3 }}
            />
            <motion.circle
              cx={b.ex}
              cy={b.ey}
              fill={SAGE}
              initial={{ r: 0 }}
              animate={{ r: [0, 0, 4.5, 4.5, 0, 0] }}
              transition={{
                duration: CYCLE,
                delay: b.delay,
                repeat: Infinity,
                ease: EASE_IN_OUT,
                times: [0, 0.26, 0.4, 0.7, 0.84, 1],
              }}
            />
          </g>
        )
      )}

      {/* ripple leaving the core */}
      {!reduce && (
        <motion.circle
          cx={C}
          cy={C}
          fill="none"
          stroke={SAGE}
          strokeWidth="1"
          initial={{ r: 6, opacity: 0 }}
          animate={{ r: [6, 22], opacity: [0.5, 0] }}
          transition={{ duration: CYCLE / 2, repeat: Infinity, ease: "easeOut" }}
        />
      )}

      {/* the core: the decision point everything branches from */}
      <motion.circle
        cx={C}
        cy={C}
        fill={SAGE}
        initial={{ r: 6 }}
        animate={reduce ? { r: 6 } : { r: [6, 7.5, 6] }}
        transition={{ duration: CYCLE / 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Thin indeterminate ring: arc breathes while the ring turns. */
function Ring({ reduce }) {
  return (
    <>
      <svg
        viewBox="0 0 240 240"
        width="100%"
        height="100%"
        aria-hidden="true"
        focusable="false"
        style={{ position: "absolute", inset: 0 }}
      >
        <circle
          cx={C}
          cy={C}
          r="112"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />
      </svg>

      <motion.div
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, willChange: "transform" }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
      >
        <svg
          viewBox="0 0 240 240"
          width="100%"
          height="100%"
          focusable="false"
          style={{ display: "block" }}
        >
          <motion.circle
            cx={C}
            cy={C}
            r="112"
            fill="none"
            stroke={SAGE}
            strokeWidth="1.8"
            strokeLinecap="round"
            initial={{ pathLength: 0.2 }}
            animate={reduce ? { pathLength: 0.2 } : { pathLength: [0.1, 0.46, 0.1] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>
    </>
  );
}

/* ----------------------------- text ------------------------------------- */

function Title({ text, reduce }) {
  const words = text.split(" ");
  return (
    <h2
      style={{
        margin: 0,
        fontSize: "clamp(26px, 5vw, 40px)",
        fontWeight: 600,
        letterSpacing: "-0.02em",
        lineHeight: 1.15,
        color: "#fff",
        textAlign: "center",
      }}
    >
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          style={{ display: "inline-block", marginRight: i < words.length - 1 ? "0.28em" : 0 }}
          initial={
            reduce ? { opacity: 0 } : { opacity: 0, y: 12, filter: "blur(8px)" }
          }
          animate={
            reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
          transition={{
            duration: 0.7,
            delay: 0.25 + i * 0.09,
            ease: EASE_OUT_EXPO,
          }}
        >
          {w}
        </motion.span>
      ))}
    </h2>
  );
}

/* ----------------------------- body (fresh state on every show) --------- */

function LoaderBody({ branches, title, description, reduce }) {
  const [phase, setPhase] = useState(0);
  const [slow, setSlow] = useState(false);
  const tree = useMemo(() => buildBranches(branches), [branches]);

  useEffect(() => {
    const tick = setInterval(
      () => setPhase((p) => Math.min(p + 1, PHASES.length - 1)),
      2800
    );
    const late = setTimeout(() => setSlow(true), 35000);
    return () => {
      clearInterval(tick);
      clearTimeout(late);
    };
  }, []);

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "36px 28px 32px",
        maxWidth: 460,
        width: "calc(100% - 32px)",
        boxSizing: "border-box",
        fontFamily: "inherit",
        background: "rgba(12, 12, 12, 0.96)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: 20,
        boxShadow: "0 24px 80px rgba(0, 0, 0, 0.8)",
      }}
    >
      {/* screen readers get one calm message instead of the changing text */}
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      >
        Generating your alternate realities. Please wait.
      </span>

      <div
        style={{
          position: "relative",
          width: "clamp(168px, 46vw, 232px)",
          aspectRatio: "1 / 1",
          marginBottom: 30,
        }}
      >
        <Ring reduce={reduce} />
        <Tree branches={tree} reduce={reduce} />
      </div>

      <Title text={title} reduce={reduce} />

      {/* fixed height so changing text never shifts the layout */}
      <div
        aria-hidden="true"
        style={{
          height: 26,
          marginTop: 12,
          position: "relative",
          width: "100%",
          textAlign: "center",
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={phase}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE_IN_OUT }}
            style={{
              margin: 0,
              fontSize: 15,
              color: SAGE,
              opacity: 0.85,
              letterSpacing: "0.01em",
            }}
          >
            {PHASES[phase]}
          </motion.p>
        </AnimatePresence>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        style={{
          margin: "18px 0 0",
          maxWidth: "34ch",
          fontSize: 14,
          lineHeight: 1.6,
          color: "rgba(255,255,255,0.62)",
          textAlign: "center",
          textWrap: "balance",
        }}
      >
        {description}
      </motion.p>

      <div style={{ height: 22, marginTop: 14 }}>
        <motion.p
          animate={{ opacity: slow ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          style={{
            margin: 0,
            fontSize: 13,
            color: "rgba(255,255,255,0.45)",
            textAlign: "center",
          }}
        >
          Taking a little longer than usual. Still working on it.
        </motion.p>
      </div>
    </motion.div>
  );
}

/* ----------------------------- public component ------------------------- */

export default function MultiverseLoader({
  isLoading,
  branches = 4,
  title = "Weaving multiverse",
  description = DEFAULT_DESCRIPTION,
  offsetTop = 0,
  zIndex = 9999,
}) {
  const reduce = useReducedMotion();

  // lock page scroll while the overlay is up, always restore afterwards
  useEffect(() => {
    if (!isLoading) return undefined;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [isLoading]);

  const overlay = (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="multiverse-loader"
          role="dialog"
          aria-modal="true"
          aria-live="polite"
          aria-busy="true"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          style={{
            position: "fixed",
            top: offsetTop,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(5, 5, 5, 0.84)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            overflow: "hidden",
          }}
        >
          <LoaderBody
            branches={branches}
            title={title}
            description={description}
            reduce={reduce}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return overlay;
  return createPortal(overlay, document.body);
}
