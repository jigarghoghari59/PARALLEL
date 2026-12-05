# PROJECT — PARALLEL

**Code:** PAR
**Title:** PARALLEL
**Tagline:** One Life. Infinite Possibilities.
**Type:** Web Application (React + Express + Gemini AI)
**Version:** v1.0

## Vision
A portal to different versions of your life. Not a chatbot — an interactive hypothetical-reality exploration platform where one original decision branches into multiple alternate timelines.

## Target User
Students and young professionals who like reflecting on life choices, creativity, and storytelling.

## Principles
- Fiction, not prediction.
- Working functionality over decoration.
- A connected journey: Dashboard → Create → Generate → Explorer → Timeline → Branch → Compare → Save.
- Near-black (#050505), sage accent #C8E9A9, purple #9678C9.
- Every button must work. No static mockups.

## Tech Stack
- **Frontend:** React (Vite), React Flow, Tailwind CSS, Recharts
- **Backend:** Express.js, Gemini AI (@google/genai), Zod validation
- **Storage:** LocalStorage (universeService.js)
- **Deploy:** Render (backend) + Vercel (frontend)

## Hard Rules
1. Gemini API key is server-side only. Never in `src/`.
2. Validate every AI JSON response with Zod before sending to client.
3. Preserve parent-child links: every branch has `parentRealityId` and `parentEventId`.
4. Never describe outcomes as guaranteed predictions. Show "speculative fiction" note.
5. Every button must work. Add loading, error, and empty states.
6. Reusable components, small files, no unnecessary dependencies.
7. Persist universes in LocalStorage via `src/services/universeService.js`.

## Success Criteria
1. User enters a decision.
2. AI returns multiple distinct realities (valid JSON).
3. Timelines are visualized and nodes are interactive.
4. User can inspect events and branch from any event.
5. Universes can be saved and reopened.
6. Consistent premium dark visual identity.
