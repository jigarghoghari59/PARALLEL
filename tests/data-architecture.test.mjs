// tests/data-architecture.test.mjs
import test from "node:test";
import assert from "node:assert/strict";

// Mock localStorage in global scope for Node.js
class MockLocalStorage {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

globalThis.window = {
  localStorage: new MockLocalStorage(),
};

const { universeService, SAMPLE_UNIVERSES } = await import("../FrontEnd/src/services/universeService.js");

test("SAMPLE_UNIVERSES contains exactly two seed universes", () => {
  assert.equal(Array.isArray(SAMPLE_UNIVERSES), true);
  assert.equal(SAMPLE_UNIVERSES.length, 2);
  assert.equal(SAMPLE_UNIVERSES[0].id, "uni-computer-eng-01");
  assert.equal(SAMPLE_UNIVERSES[1].id, "uni-tech-ent-02");
});

test("Idempotent seeding on empty storage", () => {
  globalThis.window.localStorage.clear();
  const initial = universeService.getAll();
  assert.equal(initial.length, 2, "Should initialize exactly 2 demo universes");

  // Call again — must remain 2
  const second = universeService.getAll();
  assert.equal(second.length, 2, "Second read must not duplicate demo universes");
  assert.equal(second[0].id, "uni-computer-eng-01");
  assert.equal(second[1].id, "uni-tech-ent-02");
});

test("save() persists new universe without altering demo seeds", () => {
  const newUni = universeService.save({
    title: "New AI Researcher Path",
    originalDecision: "Pursue AI Research",
    category: "Career",
    realities: [],
  });

  assert.ok(newUni.id.startsWith("u-"), "Should assign generated universe ID");
  const all = universeService.getAll();
  assert.equal(all.length, 3, "Total universes should now be 3");
  assert.equal(all[0].id, newUni.id, "Newly created universe should be prepended");
});

test("addReality() preserves parentRealityId and parentEventId", () => {
  const all = universeService.getAll();
  const targetUni = all[0];

  const newReality = {
    id: "real-child-01",
    universeId: targetUni.id,
    name: "Child Alternate Path",
    type: "alternative",
    parentRealityId: "real-software-dev",
    parentEventId: "evt-01",
    events: [],
  };

  const updatedUni = universeService.addReality(targetUni.id, newReality);
  assert.ok(updatedUni, "addReality should return the updated universe");
  const found = updatedUni.realities.find((r) => r.id === "real-child-01");
  assert.ok(found, "Added reality must exist in realities array");
  assert.equal(found.parentRealityId, "real-software-dev");
  assert.equal(found.parentEventId, "evt-01");
});

test("deriveActivities() returns up to 3 activities sorted descending by timestamp", () => {
  const mockUniverses = [
    {
      id: "u-1",
      title: "U1",
      createdAt: 1000,
      realities: [
        {
          id: "r-1",
          name: "R1",
          parentRealityId: "r-0",
          parentEventId: "e-0",
          createdAt: 2000,
          simulations: [{ id: "s-1", generatedAt: 3000 }],
        },
      ],
    },
    {
      id: "u-2",
      title: "U2",
      createdAt: 4000,
      realities: [],
    },
  ];

  const activities = universeService.deriveActivities(mockUniverses);
  assert.equal(activities.length, 3, "Should be capped at 3 activities");
  assert.equal(activities[0].timestamp, 4000, "Most recent activity first (U2 created at 4000)");
  assert.equal(activities[1].timestamp, 3000, "Second most recent (simulated day at 3000)");
  assert.equal(activities[2].timestamp, 2000, "Third most recent (branched reality at 2000)");
});

test("saveComparison() and getComparison() correctly cache comparison data", () => {
  const all = universeService.getAll();
  const uni = all[0];
  const realityIds = ["real-b", "real-a"]; // Unsorted on purpose
  const compData = {
    scores: { impact: 9 },
    summary: "Solid comparison result",
  };

  universeService.saveComparison(uni.id, realityIds, compData);
  const retrieved = universeService.getComparison(uni.id, ["real-a", "real-b"]);
  assert.ok(retrieved, "Comparison cache must be retrieved");
  assert.equal(retrieved.summary, "Solid comparison result");
});
