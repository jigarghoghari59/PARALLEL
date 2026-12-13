// src/services/universeService.js

const STORAGE_KEY = "parallel.universes";
const BACKUP_KEY = "parallel.universes.backup";
const INITIALIZED_KEY = "parallel.initialized_v5";

export const SAMPLE_UNIVERSES = [
  {
    id: "uni-computer-eng-01",
    title: "My Actual Timeline",
    originalDecision: "Choose Computer Engineering",
    pathText: "Computer Engineering → Software Development",
    category: "Career",
    status: "original",
    badgeColor: "sage",
    durationYears: 10,
    createdAt: 1761480000000, // Oct 26, 2025
    bookmarked: true,
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=85",
    comparisons: {
      "real-mechanical-eng:real-software-dev": {
        realities: [
          {
            id: "real-software-dev",
            scores: {
              careerGrowth: 9.5,
              incomePotential: 9.2,
              workLifeBalance: 7.8,
              innovationImpact: 9.0,
            },
            summary: "Deep technical software mastery with rapid startup scalability.",
          },
          {
            id: "real-mechanical-eng",
            scores: {
              careerGrowth: 9.0,
              incomePotential: 8.8,
              workLifeBalance: 8.5,
              innovationImpact: 9.5,
            },
            summary: "Pioneering physical computing, industrial robotics, and adaptive automation.",
          },
        ],
        takeaways: [
          "Choose what excites you more — coding or creating in the physical world.",
          "Software allows higher initial liquidity, while mechanical robotics yields tangible physical patents.",
        ],
        finalSummary:
          "Both realities are incredible. It all comes down to what kind of impact you want to make.",
        quickInsights:
          "Both paths lead to successful careers, but with different experiences and opportunities.",
        cachedAt: 1761480000000,
      },
    },
    realities: [
      {
        id: "real-software-dev",
        universeId: "uni-computer-eng-01",
        name: "Software Developer",
        type: "original",
        parentRealityId: null,
        parentEventId: null,
        summary: "You stayed the course in computer engineering, scaling complex cloud systems and distributed web applications.",
        career: "Senior Software Developer",
        industry: "Tech Industry",
        location: "San Francisco, CA",
        skills: ["Distributed Systems", "TypeScript", "System Architecture", "Cloud Native"],
        opportunities: ["Staff Engineer at hypergrowth scale-up", "Open source protocol leadership"],
        challenges: ["Fast-paced framework churn", "Screen fatigue"],
        outcome: "Deep technical mastery and financial independence within the core software sector.",
        image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=85",
        events: [
          {
            id: "evt-01",
            order: 1,
            year: 2026,
            age: 24,
            title: "First Backend Engineer Role",
            description: "Joined a seed-stage infrastructure company as employee #8.",
            category: "Career",
            skills: ["Distributed Systems"],
            opportunities: ["Rapid ownership"],
            challenges: ["14-hour days"],
            consequences: "Promoted to Senior Engineer in 2.5 years."
          },
          {
            id: "evt-02",
            order: 2,
            year: 2029,
            age: 27,
            title: "Cloud Infrastructure Lead",
            description: "Led migration to custom multi-region orchestrator.",
            category: "Career",
            skills: ["Kubernetes", "Architecture"],
            opportunities: ["Speaking at KubeCon"],
            challenges: ["Executive politics"],
            consequences: "Achieved principal engineer status."
          }
        ]
      },
      {
        id: "real-mechanical-eng",
        universeId: "uni-computer-eng-01",
        name: "Mechanical Engineering",
        type: "alternative",
        parentRealityId: "real-software-dev",
        parentEventId: "evt-01",
        summary: "A different path, a different you. You pivoted from pure software into physical computing, robotics and intelligent automation.",
        career: "Robotics Engineer",
        industry: "Automation",
        location: "Bangalore, India",
        skills: ["Robotics", "AI", "Engineering", "Mechanical Design"],
        opportunities: ["Research", "Startups", "Innovation"],
        challenges: ["High Technical Demands"],
        outcome: "A Pioneer in Robotics Field",
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=85",
        events: [
          {
            id: "evt-m1",
            order: 1,
            year: 2026,
            age: 18,
            title: "You Choose Mechanical Engineering",
            description: "A new chapter begins at college, where you explore the world of machines and design.",
            category: "Milestone",
            skills: ["Mechanical Design", "CAD Modeling", "Thermodynamics"],
            opportunities: ["Hands-on fabrication labs", "University robotics club lead"],
            challenges: ["Intense technical curriculum"],
            consequences: "Built exceptional mechanical intuitions that set the foundation for your career."
          },
          {
            id: "evt-m2",
            order: 2,
            year: 2028,
            age: 20,
            title: "Discover Robotics",
            description: "You fall in love with robotics and automation during a major project.",
            category: "Growth",
            skills: ["Robotics", "ROS 2", "Embedded Systems", "Sensor Fusion"],
            opportunities: ["Autonomous rover challenge finalist", "Faculty lab fellowship"],
            challenges: ["Balancing software bugs with physical wiring burnouts"],
            consequences: "Permanently shifted career trajectory toward intelligent physical automation."
          },
          {
            id: "evt-m3",
            order: 3,
            year: 2030,
            age: 22,
            title: "Join an Automation Startup",
            description: "You start working at a rising robotics startup in Bangalore.",
            category: "Career",
            skills: ["Industrial Automation", "Control Systems", "C++", "Python"],
            opportunities: ["Direct prototype ownership", "Commercial warehouse deployments"],
            challenges: ["High-stakes client deadlines and supply chain lead times"],
            consequences: "Scaled initial fleet of 40 autonomous transport robots across Indian logistics hubs."
          },
          {
            id: "evt-m4",
            order: 4,
            year: 2032,
            age: 24,
            title: "Lead a Research Team",
            description: "You lead a team working on next-gen AI robots for industrial use.",
            category: "Achievement",
            skills: ["AI Vision", "Manipulator Kinematics", "Technical Leadership"],
            opportunities: ["First author on robotic manipulation patent", "Global automation summit speaker"],
            challenges: ["High Technical Demands", "Managing cross-functional engineers"],
            consequences: "Pioneered sub-millimeter vision-guided pick-and-place precision at scale."
          },
          {
            id: "evt-m5",
            order: 5,
            year: 2035,
            age: 27,
            title: "Build a Global Impact",
            description: "Your innovations help automate industries across the world.",
            category: "Legacy",
            skills: ["System Architecture", "Global Strategy", "Ethical AI Robotics"],
            opportunities: ["Founding consortium advisor", "Multi-national industrial partnerships"],
            challenges: ["Navigating international standards and workforce displacement ethics"],
            consequences: "Cemented status as an internationally recognized pioneer in building intelligent machines."
          }
        ],
        simulations: [
          {
            id: "sim-mech-day-01",
            dayLabel: "Day 1",
            overview: {
              career: "Robotics Engineer",
              location: "Bangalore, India",
              lifestyle: "Balanced & Active",
              happiness: "92%",
              quote: "Sometimes, a different choice leads to a happier you.",
              highlights: [
                "Led a successful robotics project",
                "Traveled to Japan for research",
                "Maintained a healthy lifestyle"
              ]
            },
            entries: [
              {
                time: "07:00 AM",
                iconType: "sun",
                title: "Morning Routine",
                description: "You wake up in your cozy apartment in Bangalore, ready for a productive day.",
                experience: "Calm anticipation of the robotics testing run ahead.",
                important: false,
                image: "https://images.unsplash.com/photo-1495344517868-8ebaf0a2044a?auto=format&fit=crop&w=600&q=85"
              },
              {
                time: "10:00 AM",
                iconType: "briefcase",
                title: "At Work",
                description: "You're working on a cutting-edge robotics project at a top tech firm.",
                experience: "Activating compliant actuators on the humanoid test rig.",
                important: false,
                image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=85"
              },
              {
                time: "02:00 PM",
                iconType: "code",
                title: "Big Decision",
                description: "You get an opportunity to lead a new AI robotics team.",
                experience: "Heart beats with excitement during executive review.",
                important: true,
                image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=85"
              },
              {
                time: "07:00 PM",
                iconType: "dumbbell",
                title: "Personal Time",
                description: "Gym, good food and friends.",
                experience: "Unwinding and staying grounded with loved ones.",
                important: false,
                image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=85"
              },
              {
                time: "11:00 PM",
                iconType: "moon",
                title: "End of the Day",
                description: "You reflect on your journey — and feel content.",
                experience: "Peaceful reflection looking over Bangalore skyline.",
                important: false,
                image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=600&q=85"
              }
            ],
            generatedAt: 1761480000000
          }
        ]
      },
      {
        id: "real-product-manager",
        universeId: "uni-computer-eng-01",
        name: "Product Manager",
        type: "alternative",
        parentRealityId: "real-software-dev",
        parentEventId: null,
        summary: "You chose to lead products instead of building them. You're now a Product Manager at a top tech company, shaping the future of technology.",
        career: "Principal Product Manager",
        industry: "Tech Product",
        location: "New York, NY",
        skills: ["Strategy", "Leadership", "Business", "User Research"],
        opportunities: ["Product Leadership, Startup Founder Fellowship"],
        challenges: ["High Responsibility, Market Pressure"],
        outcome: "A fulfilling career with global impact.",
        image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=85",
        events: [
          {
            id: "evt-pm1",
            order: 1,
            year: 2027,
            age: 25,
            title: "Associate Product Manager",
            description: "Transitioned from engineering into product strategy, leading search infrastructure.",
            category: "Career",
            skills: ["Roadmapping"],
            opportunities: ["Executive mentorship"],
            challenges: ["Balancing user needs with timeline constraints"],
            consequences: "Launched feature utilized by 10M+ daily active users."
          },
          {
            id: "evt-pm2",
            order: 2,
            year: 2030,
            age: 28,
            title: "Director of Product Evolution",
            description: "Spearheaded autonomous collaborative platform vision across 4 continents.",
            category: "Milestone",
            skills: ["Executive Strategy"],
            opportunities: ["Board of advisors invitation"],
            challenges: ["Cross-timezone org friction"],
            consequences: "Grew product line annual recurring revenue by 340%."
          }
        ]
      }
    ]
  },
  {
    id: "uni-tech-ent-02",
    title: "Entrepreneur's Path",
    originalDecision: "Drop out of Corporate Tech to Build an AI Startup",
    pathText: "Computer Engineering → Startup Founder",
    category: "Career",
    status: "alternative",
    badgeColor: "purple",
    durationYears: 10,
    createdAt: 1761393600000,
    bookmarked: false,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
    comparisons: {
      "real-seed-founder:real-venture-partner": {
        realities: [
          {
            id: "real-seed-founder",
            scores: {
              careerGrowth: 9.8,
              incomePotential: 9.6,
              workLifeBalance: 6.5,
              innovationImpact: 9.9,
            },
            summary: "High-velocity venture building with complete autonomy and rapid product innovation.",
          },
          {
            id: "real-venture-partner",
            scores: {
              careerGrowth: 9.0,
              incomePotential: 9.4,
              workLifeBalance: 8.0,
              innovationImpact: 9.2,
            },
            summary: "Strategic capital allocation, mentorship, and high-leverage ecosystem influence.",
          },
        ],
        takeaways: [
          "Building directly maximizes creative control, while venture investing scales broader industry impact.",
          "Early-stage entrepreneurship demands extreme resilience, transitioning naturally into investment leadership.",
        ],
        finalSummary:
          "Both entrepreneurial paths unlock substantial market impact and long-term financial freedom.",
        quickInsights:
          "Founder offers hypergrowth and direct product creation; Venture Partner provides strategic leverage and portfolio diversification.",
        cachedAt: 1761393600000,
      },
    },
    realities: [
      {
        id: "real-seed-founder",
        universeId: "uni-tech-ent-02",
        name: "Startup Founder & CEO",
        type: "original",
        parentRealityId: null,
        parentEventId: null,
        summary: "Bootstrapped from a bedroom into an international developer platform.",
        career: "Startup Founder",
        industry: "Venture Tech",
        location: "San Francisco, CA",
        skills: ["Product Vision", "Fundraising", "GTM Strategy"],
        opportunities: ["Y Combinator batch lead", "Tier-1 VC funding"],
        challenges: ["Cash runway volatility", "Rapid hiring scaling pains"],
        outcome: "Built an enduring tech infrastructure company with 100k+ developers.",
        image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
        events: [
          {
            id: "evt-t1",
            order: 1,
            year: 2026,
            age: 24,
            title: "YC Demo Day",
            description: "Closed $3M seed round within 48 hours of presentation.",
            category: "Milestone",
            skills: ["Pitching", "Seed Fundraising"],
            opportunities: ["Tier-1 angel syndicate backing"],
            challenges: ["Overnight scaling demands"],
            consequences: "Validated core developer infrastructure thesis."
          },
          {
            id: "evt-t2",
            order: 2,
            year: 2028,
            age: 26,
            title: "Series A Expansion",
            description: "Expanded to 45 distributed engineers across three continents.",
            category: "Growth",
            skills: ["Executive Leadership", "GTM Execution"],
            opportunities: ["Enterprise Fortune 500 contracts"],
            challenges: ["Organizational culture friction"],
            consequences: "Crossed $10M ARR milestone."
          }
        ],
        simulations: [
          {
            id: "sim-founder-day-01",
            dayLabel: "Day 1",
            overview: {
              career: "Startup Founder & CEO",
              location: "San Francisco, CA",
              lifestyle: "Intense & Purposeful",
              happiness: "89%",
              quote: "The best way to predict the future is to invent it.",
              highlights: [
                "Keynote address at tech conference",
                "Productive board alignment session",
                "Late evening architectural breakthroughs"
              ]
            },
            entries: [
              {
                time: "06:30 AM",
                iconType: "sun",
                title: "Early Horizon Scan",
                description: "Reviewing European customer deployment metrics over espresso.",
                experience: "Quiet focus before team syncs.",
                important: false,
              },
              {
                time: "11:00 AM",
                iconType: "briefcase",
                title: "Series B Partner Meeting",
                description: "Pitching tier-1 Silicon Valley investment committee.",
                experience: "High-stakes clarity under intense questioning.",
                important: true,
              },
              {
                time: "06:00 PM",
                iconType: "code",
                title: "Engineering All-Hands",
                description: "Celebrating the v2.0 protocol release with the global team.",
                experience: "Deep shared camaraderie and mission pride.",
                important: false,
              }
            ],
            generatedAt: 1761393600000
          }
        ]
      },
      {
        id: "real-venture-partner",
        universeId: "uni-tech-ent-02",
        name: "Venture Partner",
        type: "alternative",
        parentRealityId: "real-seed-founder",
        parentEventId: "evt-t2",
        summary: "Transitioned from operator to early-stage deep-tech investor, backing next-gen builders.",
        career: "Venture Capital Partner",
        industry: "Venture Capital",
        location: "Palo Alto, CA",
        skills: ["Market Diligence", "Board Governance", "Capital Allocation"],
        opportunities: ["Leading deep-tech investment practice", "Global founder network"],
        challenges: ["Portfolio risk distribution", "Pacing market cycles"],
        outcome: "Recognized as a leading emerging manager in enterprise AI.",
        image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85",
        events: [
          {
            id: "evt-vp1",
            order: 1,
            year: 2029,
            age: 27,
            title: "Transition to Venture",
            description: "Joined $150M early-stage fund as Venture Partner.",
            category: "Milestone",
            skills: ["Deal Sourcing", "Due Diligence"],
            opportunities: ["Leading frontier AI investments"],
            challenges: ["Shifting mindset from daily execution to portfolio guidance"],
            consequences: "Led three seed investments that reached Series B in 18 months."
          },
          {
            id: "evt-vp2",
            order: 2,
            year: 2033,
            age: 31,
            title: "Founding Partner Role",
            description: "Inaugurated dedicated developer infrastructure seed fund.",
            category: "Achievement",
            skills: ["Fund Management", "Ecosystem Leadership"],
            opportunities: ["Global LP syndicate expansion"],
            challenges: ["Macroeconomic market corrections"],
            consequences: "Generated top-decile benchmark returns across vintage fund."
          }
        ],
        simulations: []
      }
    ]
  }
];

let memoryStore = null;
let errorListener = null;
let lastWriteError = false;

function notifyError(message) {
  if (typeof errorListener === "function") {
    try {
      errorListener(message);
    } catch (err) {
      console.error("[universeService] Error in errorListener:", err);
    }
  }
}

function getRaw() {
  if (typeof window === "undefined" || !window.localStorage) {
    if (!memoryStore) {
      memoryStore = JSON.parse(JSON.stringify(SAMPLE_UNIVERSES));
    }
    return memoryStore;
  }
  
  if (lastWriteError && memoryStore) {
    return memoryStore;
  }

  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    console.error("[universeService] Failed to read from localStorage:", err);
    notifyError("Local storage is blocked or inaccessible.");
    if (!memoryStore) {
      memoryStore = JSON.parse(JSON.stringify(SAMPLE_UNIVERSES));
    }
    return memoryStore;
  }

  // Seed SAMPLE_UNIVERSES only when no 'parallel.universes' entry exists at all (first visit)
  if (raw === null) {
    setRaw(SAMPLE_UNIVERSES);
    try {
      window.localStorage.setItem(INITIALIZED_KEY, "true");
    } catch {}
    return JSON.parse(JSON.stringify(SAMPLE_UNIVERSES));
  }
  
  try {
    const parsed = JSON.parse(raw);
    const result = Array.isArray(parsed) ? parsed : [];
    memoryStore = result;
    return result;
  } catch (err) {
    console.error("[universeService] Corrupt JSON in localStorage, copying to backup:", err);
    // If stored JSON is corrupt, do not delete it: copy it to 'parallel.universes.backup' before falling back to an empty list
    try {
      window.localStorage.setItem(BACKUP_KEY, raw);
    } catch (backupErr) {
      console.error("[universeService] Failed to copy corrupt data to backup:", backupErr);
    }
    memoryStore = [];
    return [];
  }
}

function setRaw(arr) {
  memoryStore = arr;
  lastWriteError = false;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      return true;
    } catch (err) {
      lastWriteError = true;
      console.error("[universeService] Failed to write to localStorage:", err);
      notifyError("Local storage is full or blocked. Unable to persist your changes.");
      return false;
    }
  }
  return true;
}

export const universeService = {
  onError(listener) {
    errorListener = listener;
    return () => {
      if (errorListener === listener) {
        errorListener = null;
      }
    };
  },
  setOnError(listener) {
    errorListener = listener;
  },
  hasWriteError() {
    return lastWriteError;
  },
  getAll() {
    return getRaw();
  },
  getById(id) {
    return getRaw().find((u) => u.id === id);
  },
  save(universe) {
    const list = getRaw();
    const now = Date.now();
    const newUni = {
      id: universe.id ?? `u-${now}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: universe.createdAt ?? now,
      bookmarked: universe.bookmarked ?? false,
      realities: universe.realities ?? [],
      ...universe,
    };
    list.unshift(newUni);
    setRaw(list);
    return newUni;
  },
  addReality(universeId, reality) {
    const list = getRaw();
    const uni = list.find((u) => u.id === universeId);
    if (!uni) return null;
    if (!Array.isArray(uni.realities)) uni.realities = [];
    const existingIndex = uni.realities.findIndex((r) => r.id === reality.id);
    if (existingIndex >= 0) {
      uni.realities[existingIndex] = { ...uni.realities[existingIndex], ...reality };
    } else {
      uni.realities.push(reality);
    }
    setRaw(list);
    return uni;
  },
  update(id, patch) {
    const list = getRaw().map((u) => (u.id === id ? { ...u, ...patch } : u));
    setRaw(list);
    return list.find((u) => u.id === id);
  },
  remove(id) {
    const list = getRaw().filter((u) => u.id !== id);
    setRaw(list);
  },
  toggleBookmark(id) {
    const list = getRaw().map((u) =>
      u.id === id ? { ...u, bookmarked: !u.bookmarked } : u
    );
    setRaw(list);
    return list.find((u) => u.id === id);
  },
  getComparison(universeId, realityIds = []) {
    const uni = this.getById(universeId);
    if (!uni || !uni.comparisons) return null;
    const key = [...realityIds].sort().join(":");
    return uni.comparisons[key] || null;
  },
  saveComparison(universeId, realityIds = [], comparisonData = {}) {
    const uni = this.getById(universeId);
    if (!uni) return null;
    const comparisons = { ...(uni.comparisons || {}) };
    const key = [...realityIds].sort().join(":");
    comparisons[key] = {
      ...comparisonData,
      cachedAt: Date.now(),
    };
    return this.update(universeId, { comparisons });
  },
  addSimulation(universeId, realityId, simulation) {
    const list = getRaw();
    const uni = list.find((u) => u.id === universeId);
    if (!uni) return null;
    const reality = uni.realities?.find((r) => r.id === realityId);
    if (!reality) return null;
    if (!Array.isArray(reality.simulations)) reality.simulations = [];

    const simWithId = {
      id: simulation.id || `sim-${Date.now()}`,
      dayLabel: `Day ${reality.simulations.length + 1}`,
      generatedAt: Date.now(),
      ...simulation,
    };
    reality.simulations = [
      simWithId,
      ...reality.simulations.filter((s) => s.id !== simWithId.id),
    ].slice(0, 5);

    setRaw(list);
    return reality.simulations;
  },
  resetToSample() {
    setRaw(SAMPLE_UNIVERSES);
    return SAMPLE_UNIVERSES;
  },
  deriveActivities(universes = []) {
    const activities = [];
    const uniList = Array.isArray(universes) ? universes : [];

    uniList.forEach((u) => {
      if (!u) return;
      // 1. Universe creation
      activities.push({
        id: `act-create-${u.id}`,
        type: "create",
        title: `Created universe: "${u.title || u.originalDecision}"`,
        timestamp: u.createdAt || Date.now(),
        universeId: u.id,
      });

      // 2. Realities & branches
      (u.realities || []).forEach((r) => {
        if (!r) return;
        if (r.parentRealityId && r.parentEventId) {
          activities.push({
            id: `act-branch-${r.id}`,
            type: "branch",
            title: `Branched reality: "${r.name}"`,
            timestamp: r.createdAt || u.createdAt || Date.now(),
            universeId: u.id,
            realityId: r.id,
          });
        }

        // 3. Simulations
        (r.simulations || []).forEach((s) => {
          if (!s) return;
          activities.push({
            id: `act-sim-${s.id}`,
            type: "simulate",
            title: `Simulated a day in "${r.name}"`,
            timestamp: s.generatedAt || Date.now(),
            universeId: u.id,
            realityId: r.id,
          });
        });
      });
    });

    return activities
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 3);
  }
};
