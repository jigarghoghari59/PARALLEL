# PARALLEL

**One Life. Infinite Possibilities.**

PARALLEL is an AI-powered platform for exploring alternate versions of your life. Enter a decision, generate alternate realities, explore branching timelines, compare paths and simulate a fictional day in any of them. All outcomes are AI-generated speculative fiction, not predictions.

## Stack
React 19 + Vite, Tailwind CSS 4, Framer Motion, React Flow, Recharts, Three.js. Express 5 + Zod + Google Gemini on the server. Universes persist in browser LocalStorage.

## Run locally
```bash
npm install
cp .env.example .env   # add GEMINI_API_KEY, or set MOCK_AI=true for built-in sample data
npm run dev            # client on :5173, API on :5000
```

Without a Gemini key the server returns clearly flagged sample data (`source: "mock"`).

## Environment
| Variable | Where | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | server | Gemini key (never exposed to the client) |
| `GEMINI_MODEL` | server | Model name |
| `CLIENT_ORIGIN` | server | Allowed frontend origin (required in production) |
| `VITE_API_URL` | client build | Backend base URL |

See `docs/` for architecture, features and deployment notes.
