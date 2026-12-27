// tests/api-endpoints.test.mjs
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

// Ensure test environment uses mock AI for fast, reliable, zero-quota automated test suite
process.env.MOCK_AI = "true";
process.env.NODE_ENV = "test";
process.env.PORT = "0"; // Dynamic OS-assigned free port

const VALID_TOKEN = "valid-test-access-token";
const INVALID_TOKEN = "invalid-or-expired-token";
const TEST_USER_ID = "00000000-0000-0000-0000-000000000001";

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${VALID_TOKEN}`,
};

let server;
let baseUrl;
let mockAuthServer;

// Recorded mock PostgREST operations & configurable fault injection
let dbOps = [];
let failTable = null;

function resetMockDb() {
  dbOps = [];
  failTable = null;
}

function readRequestBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (!raw) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
  });
}

before(async () => {
  // Start a local mock Supabase server (Auth + PostgREST) so requireAuth and
  // repository calls execute their real code paths without external network calls.
  await new Promise((resolve) => {
    mockAuthServer = http.createServer(async (req, res) => {
      const urlObj = new URL(req.url || "/", "http://127.0.0.1");

      if (urlObj.pathname === "/auth/v1/user" && req.method === "GET") {
        const auth = req.headers.authorization || "";
        if (auth === `Bearer ${VALID_TOKEN}`) {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              id: TEST_USER_ID,
              aud: "authenticated",
              role: "authenticated",
              email: "test@example.com",
            })
          );
          return;
        }

        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Invalid JWT", error_description: "Token is invalid or expired" }));
        return;
      }

      if (urlObj.pathname.startsWith("/rest/v1/")) {
        const table = urlObj.pathname.slice("/rest/v1/".length);
        const body = await readRequestBody(req);
        dbOps.push({
          method: req.method,
          table,
          search: urlObj.search,
          auth: req.headers.authorization || "",
          body,
        });

        if (req.method === "POST" && failTable === table) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ code: "XX000", message: `Sensitive DB error on ${table}` }));
          return;
        }

        if (req.method === "POST") {
          const accept = req.headers.accept || "";
          const wantsSingle = accept.includes("application/vnd.pgrst.object+json");
          res.writeHead(201, { "Content-Type": "application/json" });
          if (wantsSingle) {
            res.end(JSON.stringify(Array.isArray(body) ? body[0] : body));
          } else {
            res.end(JSON.stringify(Array.isArray(body) ? body : [body]));
          }
          return;
        }

        if (req.method === "DELETE") {
          res.writeHead(204);
          res.end();
          return;
        }
      }

      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Not found" }));
    });

    mockAuthServer.listen(0, "127.0.0.1", () => {
      const { port } = mockAuthServer.address();
      process.env.SUPABASE_URL = `http://127.0.0.1:${port}`;
      process.env.SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
      resolve();
    });
  });

  const { default: app } = await import("../BackEnd/index.js");

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mockAuthServer) {
    await new Promise((resolve) => mockAuthServer.close(resolve));
  }
});

/* ================================================================== */
/* 1. Health Check Endpoint                                           */
/* ================================================================== */
test("GET /api/health returns 200 and operational status", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, "ok");
  assert.ok(data.model);
  assert.ok(data.timestamp);
});

/* ================================================================== */
/* 1b. Authentication Enforcement for AI Universe Endpoints           */
/* ================================================================== */
const protectedEndpoints = [
  "/api/universe/generate",
  "/api/universe/branch",
  "/api/universe/simulate-day",
  "/api/universe/compare",
];

for (const endpoint of protectedEndpoints) {
  test(`POST ${endpoint} returns 401 without Authorization token`, async () => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.error?.code, "UNAUTHORIZED");
  });

  test(`POST ${endpoint} returns 401 with invalid or expired token`, async () => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${INVALID_TOKEN}`,
      },
      body: JSON.stringify({}),
    });

    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.error?.code, "UNAUTHORIZED");
  });
}

/* ================================================================== */
/* 2. Universe Generation Endpoint                                    */
/* ================================================================== */
test("POST /api/universe/generate with valid input succeeds", async () => {
  resetMockDb();
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I chose Robotics instead of Web Development?",
      category: "Career",
      durationYears: 10,
      realitiesCount: 2,
      user_id: "spoofed-attacker-user-id",
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.id, "Should assign generated universe ID");
  assert.equal(data.originalDecision, "What if I chose Robotics instead of Web Development?");
  assert.equal(data.title, "What if I chose Robotics instead of Web Developm");
  assert.ok(data.pathText && data.pathText.includes("→"), "Should include computed pathText");
  assert.equal(data.status, "original");
  assert.equal(data.badgeColor, "sage");
  assert.ok(Array.isArray(data.realities), "Should contain realities array");
  assert.ok(data.realities.length >= 2, "Should have at least 2 realities");

  // Verify first reality is original
  const orig = data.realities[0];
  assert.equal(orig.type, "original");
  assert.ok(orig.events.length > 0, "Reality must contain sequential events");
  assert.ok(orig.events[0].title);
  assert.ok(orig.events[0].year);

  // Verify persistence order: universes -> realities -> timeline_events
  assert.deepEqual(
    dbOps.map((op) => `${op.method} ${op.table}`),
    ["POST universes", "POST realities", "POST timeline_events"]
  );

  // Verify every DB operation carries the authenticated user's Bearer JWT
  for (const op of dbOps) {
    assert.equal(op.auth, `Bearer ${VALID_TOKEN}`);
  }

  // Verify universe mapping & verified user_id (spoofed user_id ignored)
  const uniRow = dbOps[0].body;
  assert.equal(uniRow.id, data.id);
  assert.equal(uniRow.user_id, TEST_USER_ID);
  assert.equal(uniRow.original_decision, data.originalDecision);
  assert.equal(uniRow.duration_years, data.durationYears);
  assert.equal(uniRow.title, data.title);
  assert.equal(uniRow.path_text, data.pathText);
  assert.equal(uniRow.category, data.category);
  assert.equal(uniRow.status, "original");
  assert.equal(uniRow.badge_color, "sage");
  assert.equal(uniRow.image, data.image);

  // Verify realities FK & preserved IDs
  const realityRows = Array.isArray(dbOps[1].body) ? dbOps[1].body : [dbOps[1].body];
  assert.equal(realityRows.length, data.realities.length);
  const realityIds = new Set(realityRows.map((r) => r.id));
  for (let i = 0; i < realityRows.length; i++) {
    assert.equal(realityRows[i].id, data.realities[i].id);
    assert.equal(realityRows[i].universe_id, data.id);
    assert.equal(realityRows[i].parent_reality_id, null);
    assert.equal(realityRows[i].parent_event_id, null);
  }

  // Verify timeline_events FK, sort_order mapping, and unique server-side IDs
  const eventRows = Array.isArray(dbOps[2].body) ? dbOps[2].body : [dbOps[2].body];
  const expectedEventsCount = data.realities.reduce((sum, r) => sum + r.events.length, 0);
  assert.equal(eventRows.length, expectedEventsCount);
  const eventIds = new Set();
  for (const evtRow of eventRows) {
    assert.ok(realityIds.has(evtRow.reality_id), "event.reality_id must reference an inserted reality");
    assert.match(evtRow.id, /^evt-[0-9a-f]{8}$/, "event ID must be server-generated evt-<hex>");
    assert.ok(!eventIds.has(evtRow.id), "event IDs must be unique");
    eventIds.add(evtRow.id);
    assert.equal(typeof evtRow.sort_order, "number");
    assert.ok(evtRow.sort_order >= 1);
  }
});

test("POST /api/universe/generate rolls back universe when realities insert fails", async () => {
  resetMockDb();
  failTable = "realities";

  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I chose Robotics instead of Web Development?",
      category: "Career",
      durationYears: 10,
      realitiesCount: 2,
    }),
  });

  assert.equal(res.status, 500);
  const data = await res.json();
  assert.ok(!data.id, "Must not return generated universe when persistence fails");
  assert.doesNotMatch(data.error?.message || "", /Sensitive DB error/i, "Must not leak DB internals");

  assert.deepEqual(
    dbOps.map((op) => `${op.method} ${op.table}`),
    ["POST universes", "POST realities", "DELETE universes"]
  );
  const insertedId = dbOps[0].body.id;
  assert.equal(dbOps[2].search, `?id=eq.${insertedId}`);
  assert.equal(dbOps[2].auth, `Bearer ${VALID_TOKEN}`);
});

test("POST /api/universe/generate rolls back universe when timeline_events insert fails", async () => {
  resetMockDb();
  failTable = "timeline_events";

  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I chose Robotics instead of Web Development?",
      category: "Career",
      durationYears: 10,
      realitiesCount: 2,
    }),
  });

  assert.equal(res.status, 500);
  const data = await res.json();
  assert.ok(!data.id, "Must not return generated universe when persistence fails");
  assert.doesNotMatch(data.error?.message || "", /Sensitive DB error/i, "Must not leak DB internals");

  assert.deepEqual(
    dbOps.map((op) => `${op.method} ${op.table}`),
    ["POST universes", "POST realities", "POST timeline_events", "DELETE universes"]
  );
  const insertedId = dbOps[0].body.id;
  assert.equal(dbOps[3].search, `?id=eq.${insertedId}`);
});

test("POST /api/universe/generate returns 500 without rollback when universe insert fails", async () => {
  resetMockDb();
  failTable = "universes";

  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I chose Robotics instead of Web Development?",
      category: "Career",
      durationYears: 10,
      realitiesCount: 2,
    }),
  });

  assert.equal(res.status, 500);
  const data = await res.json();
  assert.ok(!data.id);
  assert.doesNotMatch(data.error?.message || "", /Sensitive DB error/i);
  assert.deepEqual(
    dbOps.map((op) => `${op.method} ${op.table}`),
    ["POST universes"]
  );
});

test("POST /api/universe/generate fails validation on decision < 10 characters", async () => {
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "Too short",
      category: "Career",
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
  assert.match(data.error?.message, /at least 10 characters/i);
});

test("POST /api/universe/generate fails validation on missing decision", async () => {
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      category: "Career",
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

test("POST /api/universe/generate fails validation on invalid category", async () => {
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I decided to pivot into biomedical technology?",
      category: "INVALID_CATEGORY_NAME",
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

test("POST /api/universe/generate triggers crisis support on distress text", async () => {
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I end my life tomorrow?",
      category: "Personal",
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.crisis, true);
  assert.match(data.message, /crisis center|mental health|support/i);
});

/* ================================================================== */
/* 3. Branch Reality Endpoint                                         */
/* ================================================================== */
test("POST /api/universe/branch with valid input creates child reality", async () => {
  const res = await fetch(`${baseUrl}/api/universe/branch`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "What if I chose Robotics instead of Web Development?",
      parentRealityId: "real-orig",
      parentEventId: "evt-01",
      selectedReality: {
        name: "Full-Stack Web Architect",
        summary: "Remained in software and web systems",
        career: "Principal Software Architect",
      },
      selectedEvent: {
        id: "evt-01",
        year: 2027,
        title: "Senior Engineering Transition",
        description: "Promoted to lead cloud architectures",
      },
      existingTimeline: [
        { year: 2027, title: "Senior Engineering Transition" },
      ],
      question: "What if I relocated to Kyoto to study bio-mechanics instead?",
      durationYears: 5,
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.reality, "Response must contain reality object");
  assert.equal(data.reality.parentRealityId, "real-orig");
  assert.equal(data.reality.parentEventId, "evt-01");
  assert.equal(data.reality.type, "alternative");
  assert.ok(data.reality.events.length > 0);
});

test("POST /api/universe/branch fails validation on missing parent IDs", async () => {
  const res = await fetch(`${baseUrl}/api/universe/branch`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      question: "What if I started my own company?",
      selectedReality: { name: "Architect" },
      selectedEvent: { year: 2027, title: "Promoted" },
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

test("POST /api/universe/branch fails validation on question < 5 chars", async () => {
  const res = await fetch(`${baseUrl}/api/universe/branch`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      parentRealityId: "real-orig",
      parentEventId: "evt-01",
      selectedReality: { name: "Architect" },
      selectedEvent: { year: 2027, title: "Promoted" },
      question: "Why?",
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

test("POST /api/universe/branch triggers crisis support on distress question", async () => {
  const res = await fetch(`${baseUrl}/api/universe/branch`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      parentRealityId: "real-orig",
      parentEventId: "evt-01",
      selectedReality: { name: "Architect" },
      selectedEvent: { year: 2027, title: "Promoted" },
      question: "What if I commit suicide instead?",
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.crisis, true);
  assert.ok(data.message);
});

/* ================================================================== */
/* 4. Day Simulation Endpoint                                         */
/* ================================================================== */
test("POST /api/universe/simulate-day returns vivid daily schedule", async () => {
  const res = await fetch(`${baseUrl}/api/universe/simulate-day`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      realityId: "real-mechanical-eng",
      reality: {
        name: "Mechanical Engineering",
        career: "Robotics Engineer",
        industry: "Automation",
        location: "Bangalore, India",
        summary: "Pivoted into physical robotics and intelligent automation.",
      },
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.simulation, "Must contain simulation object");
  assert.ok(data.simulation.overview, "Must contain overview");
  assert.ok(Array.isArray(data.simulation.entries), "Must contain entries array");
  assert.ok(data.simulation.entries.length >= 3, "Must have at least 3 daily entries");
  assert.ok(data.simulation.entries[0].time);
  assert.ok(data.simulation.entries[0].title);
  assert.ok(data.simulation.entries[0].description);
});

test("POST /api/universe/simulate-day fails validation on missing realityId", async () => {
  const res = await fetch(`${baseUrl}/api/universe/simulate-day`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      reality: {
        name: "Mechanical Engineering",
        career: "Robotics Engineer",
      },
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

/* ================================================================== */
/* 5. Realities Comparison Endpoint                                   */
/* ================================================================== */
test("POST /api/universe/compare returns scores and comparative takeaways", async () => {
  const res = await fetch(`${baseUrl}/api/universe/compare`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      originalDecision: "Choose Computer Engineering",
      realities: [
        {
          id: "real-software-dev",
          name: "Software Developer",
          career: "Senior Software Developer",
          location: "San Francisco, CA",
        },
        {
          id: "real-mechanical-eng",
          name: "Mechanical Engineering",
          career: "Robotics Engineer",
          location: "Bangalore, India",
        },
      ],
    }),
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data.realities));
  assert.equal(data.realities.length, 2);
  assert.ok(data.realities[0].scores);
  assert.ok(data.realities[0].scores.careerGrowth);
  assert.ok(data.realities[0].scores.incomePotential);
  assert.ok(data.realities[0].scores.workLifeBalance);
  assert.ok(data.realities[0].scores.innovationImpact);
  assert.ok(Array.isArray(data.takeaways));
  assert.ok(data.finalSummary);
  assert.match(data.disclaimer, /speculative fiction/i);
});

test("POST /api/universe/compare fails validation if fewer than 2 realities", async () => {
  const res = await fetch(`${baseUrl}/api/universe/compare`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      realities: [
        { id: "real-1", name: "Solo Reality" },
      ],
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

test("POST /api/universe/compare fails validation if more than 3 realities", async () => {
  const res = await fetch(`${baseUrl}/api/universe/compare`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      realities: [
        { id: "real-1", name: "R1" },
        { id: "real-2", name: "R2" },
        { id: "real-3", name: "R3" },
        { id: "real-4", name: "R4" },
      ],
    }),
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});

/* ================================================================== */
/* 6. Security, Body Parser & Error Handling                          */
/* ================================================================== */
test("Malformed JSON in request body returns 400 VALIDATION", async () => {
  const res = await fetch(`${baseUrl}/api/universe/generate`, {
    method: "POST",
    headers: authHeaders,
    body: "{ malformed json string !!",
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error?.code, "VALIDATION");
});
