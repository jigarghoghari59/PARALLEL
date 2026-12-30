// FrontEnd/src/components/auth/TimelineDivergence.jsx
import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const ORIGIN = { x: 380, y: 675 };

// Sage path (Login / returning) sweeps left & up from Earth's horizon, staying well below headline
const LOGIN_PATH_D = "M 380 675 C 376 585, 275 535, 248 440 C 232 385, 244 335, 232 290";
// Purple path (Signup / new timeline) sweeps right & up from Earth's horizon
const SIGNUP_PATH_D = "M 380 675 C 384 585, 485 535, 512 440 C 528 385, 516 335, 528 290";

const LOGIN_MILESTONES = [
  { id: "l1", t: 0.26, year: "2028", label: "Moved to Kyoto", dx: -14, dy: 4, anchor: "end" },
  { id: "l2", t: 0.56, year: "2031", label: "Built a coastal studio", dx: -14, dy: 4, anchor: "end" },
  { id: "l3", t: 0.88, year: "2034", label: "Taught at night school", dx: -14, dy: 4, anchor: "end" },
];

const SIGNUP_MILESTONES = [
  { id: "s1", t: 0.26, year: "2028", label: "Joined a small lab", dx: 14, dy: 4, anchor: "start" },
  { id: "s2", t: 0.56, year: "2031", label: "Founded a design co-op", dx: 14, dy: 4, anchor: "start" },
  { id: "s3", t: 0.88, year: "2034", label: "Published a field guide", dx: 14, dy: 4, anchor: "start" },
];

const ACTIVE_CYCLE_MS = 8200;

export function TimelineDivergence({ mode = "login", animate = true }) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animate && !prefersReducedMotion;
  const isLogin = mode === "login";

  const loginPathRef = useRef(null);
  const signupPathRef = useRef(null);
  const progressRef = useRef(0);
  const startTimeRef = useRef(null);

  const [loginPoints, setLoginPoints] = useState([]);
  const [signupPoints, setSignupPoints] = useState([]);
  const [travelPoint, setTravelPoint] = useState(ORIGIN);
  const [travelProgress, setTravelProgress] = useState(0);

  // Measure exact milestone coordinates along each Bezier path
  useEffect(() => {
    const compute = (pathEl, items) => {
      if (!pathEl) return [];
      const len = pathEl.getTotalLength();
      return items.map((m) => {
        const pt = pathEl.getPointAtLength(len * m.t);
        return { ...m, x: pt.x, y: pt.y };
      });
    };

    setLoginPoints(compute(loginPathRef.current, LOGIN_MILESTONES));
    setSignupPoints(compute(signupPathRef.current, SIGNUP_MILESTONES));
  }, []);

  // Restart light smoothly when switching active timeline
  useEffect(() => {
    startTimeRef.current = null;
    progressRef.current = 0;
    setTravelProgress(0);

    const activePathEl = isLogin ? loginPathRef.current : signupPathRef.current;
    if (!activePathEl) return undefined;

    if (!shouldAnimate) {
      const len = activePathEl.getTotalLength();
      const mid = activePathEl.getPointAtLength(len * 0.58);
      setTravelPoint({ x: mid.x, y: mid.y });
      setTravelProgress(0.58);
      return undefined;
    }

    let rafId;
    const tick = (now) => {
      if (startTimeRef.current === null) startTimeRef.current = now;
      const elapsed = now - startTimeRef.current;
      // Wait briefly on first draw before traveling
      const p = (elapsed % ACTIVE_CYCLE_MS) / ACTIVE_CYCLE_MS;
      const len = activePathEl.getTotalLength();
      const pt = activePathEl.getPointAtLength(len * p);
      progressRef.current = p;
      setTravelPoint({ x: pt.x, y: pt.y });
      setTravelProgress(p);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isLogin, shouldAnimate]);

  const activeColor = isLogin ? "#C8E9A9" : "#9678C9";
  const drawTransition = shouldAnimate
    ? { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
    : { duration: 0 };

  const renderMilestones = (points, isBranchActive, color, baseDelay) =>
    points.map((m, idx) => {
      const dist = travelProgress - m.t;
      const isLit = isBranchActive && dist >= -0.02 && dist <= 0.14;
      const isPassed = isBranchActive && dist > 0.14;
      const dotOpacity = !isBranchActive ? 0.45 : isLit ? 1 : isPassed ? 0.92 : 0.72;
      const textOpacity = !isBranchActive ? 0.45 : isLit ? 1 : isPassed ? 0.85 : 0.65;

      return (
        <motion.g
          key={m.id}
          initial={shouldAnimate ? { opacity: 0, y: 6 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldAnimate
              ? { duration: 0.35, delay: baseDelay + idx * 0.12, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
        >
          {/* Crisp outer ring when light passes */}
          <circle
            cx={m.x}
            cy={m.y}
            r={isLit ? 10 : 6.5}
            fill="none"
            stroke={color}
            strokeWidth={isLit ? 1.5 : 1}
            strokeOpacity={isLit ? 0.9 : isBranchActive ? 0.45 : 0.25}
            style={{ transition: "r 260ms ease, stroke-opacity 260ms ease" }}
          />
          <circle
            cx={m.x}
            cy={m.y}
            r={isLit ? 4 : 3}
            fill={isBranchActive ? color : "#A5A7A3"}
            fillOpacity={dotOpacity}
            style={{ transition: "r 220ms ease, fill-opacity 260ms ease" }}
          />
          <text
            x={m.x + m.dx}
            y={m.y + m.dy}
            textAnchor={m.anchor}
            fontFamily="Inter, system-ui, sans-serif"
            fontSize="12"
            fill={isLit ? "#F2F3F0" : "#E4E6E1"}
            fillOpacity={textOpacity}
            style={{ transition: "fill-opacity 260ms ease, fill 260ms ease" }}
          >
            <tspan fill={isBranchActive ? color : "#A5A7A3"} fontWeight="600">
              {m.year}
            </tspan>
            <tspan> · {m.label}</tspan>
          </text>
        </motion.g>
      );
    });

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
      <svg
        viewBox="0 0 760 760"
        preserveAspectRatio="xMidYMax meet"
        fill="none"
        aria-hidden="true"
        className="w-full h-full block"
      >
        {/* Subtle vertical stem rising from Earth's horizon */}
        <motion.path
          d="M 380 760 L 380 675"
          stroke="#F2F3F0"
          strokeOpacity="0.35"
          strokeWidth="1.25"
          initial={shouldAnimate ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: shouldAnimate ? 0.3 : 0 }}
        />

        {/* Sage branch (Returning / Login) */}
        <motion.path
          ref={loginPathRef}
          d={LOGIN_PATH_D}
          stroke="#C8E9A9"
          strokeWidth={isLogin ? 2.2 : 1.4}
          strokeLinecap="round"
          initial={shouldAnimate ? { pathLength: 0, strokeOpacity: 0.45 } : false}
          animate={{
            pathLength: 1,
            strokeOpacity: isLogin ? 0.95 : 0.45,
          }}
          transition={{
            pathLength: drawTransition,
            strokeOpacity: { duration: shouldAnimate ? 0.35 : 0 },
          }}
        />

        {/* Purple branch (New timeline / Signup) */}
        <motion.path
          ref={signupPathRef}
          d={SIGNUP_PATH_D}
          stroke="#9678C9"
          strokeWidth={!isLogin ? 2.2 : 1.4}
          strokeLinecap="round"
          initial={shouldAnimate ? { pathLength: 0, strokeOpacity: 0.45 } : false}
          animate={{
            pathLength: 1,
            strokeOpacity: !isLogin ? 0.95 : 0.45,
          }}
          transition={{
            pathLength: drawTransition,
            strokeOpacity: { duration: shouldAnimate ? 0.35 : 0 },
          }}
        />

        {/* Divergence origin node on Earth's horizon */}
        <circle cx={ORIGIN.x} cy={ORIGIN.y} r="9" fill="none" stroke={activeColor} strokeOpacity="0.4" strokeWidth="1" />
        <circle cx={ORIGIN.x} cy={ORIGIN.y} r="3.5" fill="#F2F3F0" />

        {/* Milestones */}
        {renderMilestones(loginPoints, isLogin, "#C8E9A9", 0.38)}
        {renderMilestones(signupPoints, !isLogin, "#9678C9", 0.46)}

        {/* Signature traveling point of light along active path */}
        <g style={{ transition: "opacity 250ms ease" }}>
          <circle
            cx={travelPoint.x}
            cy={travelPoint.y}
            r="8"
            fill={activeColor}
            fillOpacity="0.22"
          />
          <circle
            cx={travelPoint.x}
            cy={travelPoint.y}
            r="3.2"
            fill="#F2F3F0"
          />
        </g>
      </svg>

      {/* Subtle example label pinned near bottom-right of left panel */}
      <span className="absolute bottom-5 right-6 text-[11px] text-muted/80 tracking-normal">
        Example milestones · speculative fiction
      </span>
    </div>
  );
}
