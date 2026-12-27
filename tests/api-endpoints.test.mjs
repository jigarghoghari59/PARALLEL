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

const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${VALID_TOKEN}`,
};

let server;
let baseUrl;
let mockAuthServer;

before(async () => {
  // Start a local mock Supabase Auth server so requireAuth executes its full
  // verifier.auth.getUser(token) path without external network calls.
  await new Promise((resolve) => {
    mockAuthServer = http.createServer((req, res) => {
      if (req.url?.startsWith("/auth/v1/user") && req.method === "GET") {
        const auth = req.headers.authorization || "";
        if (auth === `Bearer ${VALID_TOKEN}`) {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              id: "00000000-0000-0000-0000-000000000001",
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

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(data.id, "Should assign generated universe ID");
  assert.equal(data.originalDecision, "What if I chose Robotics instead of Web Development?");
  assert.ok(Array.isArray(data.realities), "Should contain realities array");
  assert.ok(data.realities.length >= 2, "Should have at least 2 realities");

  // Verify first reality is original
  const orig = data.realities[0];
  assert.equal(orig.type, "original");
  assert.ok(orig.events.length > 0, "Reality must contain sequential events");
  assert.ok(orig.events[0].title);
  assert.ok(orig.events[0].year);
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
