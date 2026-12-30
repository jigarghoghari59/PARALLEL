// server/services/imageService.js
// Resolves subject-matched photography URLs for universes and realities.

const PHOTO_CATALOG = [
  // Software, Coding & Web
  {
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Education"],
    keywords: [
      "software", "coding", "code", "developer", "programmer", "programming",
      "computer", "web", "app", "backend", "frontend", "fullstack", "devops",
      "cloud", "typescript", "javascript", "python", "saas", "cybersecurity",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Education"],
    keywords: [
      "ai", "artificial intelligence", "machine learning", "data", "algorithm",
      "semiconductor", "chip", "processor", "hardware", "quantum", "tech",
      "technology", "neural", "computing", "electronics",
    ],
  },

  // Robotics, Mechanical & Industrial Engineering
  {
    url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Education"],
    keywords: [
      "robotics", "robot", "mechanical", "automation", "mechatronics",
      "manufacturing", "industrial", "prototype", "lab", "laboratory",
      "engineer", "engineering", "biomedical", "aerospace", "drone",
    ],
  },

  // Automotive, EV & Mobility
  {
    url: "https://images.unsplash.com/photo-1617654112368-307921291f42?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Lifestyle"],
    keywords: [
      "automotive", "car", "ev", "electric vehicle", "motorsport", "racing",
      "mobility", "transport", "vehicle", "tesla", "mechanic",
    ],
  },

  // Medicine, Healthcare & Life Sciences
  {
    url: "https://images.unsplash.com/photo-1576670159375-8beb7c963ead?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Education"],
    keywords: [
      "doctor", "medicine", "medical", "surgeon", "surgery", "hospital",
      "clinic", "healthcare", "nurse", "nursing", "biotech", "biology",
      "pharmacy", "pharma", "genetics", "neuroscience", "researcher",
      "scientist", "chemistry", "microscope", "life science", "health",
    ],
  },

  // Culinary, Chef, Bakery & Hospitality
  {
    url: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Lifestyle", "Personal"],
    keywords: [
      "chef", "cook", "cooking", "culinary", "kitchen", "gastronomy",
      "michelin", "catering", "food", "pastry",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Lifestyle", "Personal"],
    keywords: [
      "bakery", "baker", "bread", "croissant", "patisserie", "artisan",
      "baking", "dough", "flour", "cake",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Lifestyle", "Relationships"],
    keywords: [
      "restaurant", "hospitality", "bistro", "dining", "barista", "sommelier",
      "hotel", "tavern", "eatery",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1520209268518-aec60b8bb5ca?auto=format&fit=crop&w=1000&q=85",
    categories: ["Lifestyle", "Personal", "Relationships"],
    keywords: [
      "coffee", "cafe", "roastery", "espresso", "tea", "writer", "freelance",
      "remote", "cozy", "slow living",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=85",
    categories: ["Lifestyle", "Personal", "Relationships"],
    keywords: [
      "home cooking", "nutrition", "dietitian", "wellness", "family",
      "domestic", "recipe",
    ],
  },

  // Music, Audio & Performing Arts
  {
    url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Personal", "Lifestyle"],
    keywords: [
      "music", "musician", "guitar", "guitarist", "band", "singer",
      "songwriter", "audio", "producer", "recording", "sound", "studio",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1520523839896-5aa46339d672?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Personal", "Education"],
    keywords: [
      "piano", "pianist", "classical", "composer", "orchestra", "symphony",
      "conservatory", "jazz", "keyboard",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Lifestyle", "Personal"],
    keywords: [
      "concert", "stage", "performer", "tour", "festival", "dj", "live",
      "theater", "theatre", "acting", "actor", "drama",
    ],
  },

  // Art, Painting & Fine Arts
  {
    url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Personal", "Lifestyle"],
    keywords: [
      "art", "artist", "paint", "painting", "painter", "canvas", "illustration",
      "illustrator", "sculpture", "fine art", "creative", "gallery",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Personal", "Education"],
    keywords: [
      "museum", "curator", "exhibition", "history", "art history", "fashion",
      "luxury", "aesthetic", "editorial",
    ],
  },

  // Film, Cinema & Photography
  {
    url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Personal"],
    keywords: [
      "film", "filmmaker", "cinema", "director", "movie", "cinematography",
      "video", "documentary", "media", "youtube", "creator", "photography",
      "photographer", "camera", "journalist",
    ],
  },

  // Finance, Trading & Economics
  {
    url: "https://images.unsplash.com/photo-1591696205602-2f950c417cb9?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career"],
    keywords: [
      "finance", "financial", "stock", "trading", "trader", "invest",
      "investment", "economics", "economist", "bank", "banking", "fintech",
      "accounting", "wealth", "venture capital", "vc", "analyst", "crypto",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1768055105681-7d2096c5165f?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career"],
    keywords: [
      "wall street", "hedge fund", "portfolio", "quant", "markets", "broker",
      "commodities",
    ],
  },

  // Architecture, Real Estate & Urban Design
  {
    url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Location", "Lifestyle"],
    keywords: [
      "architecture", "architect", "interior design", "real estate", "housing",
      "modern home", "construction", "civil", "urban", "design",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Location"],
    keywords: [
      "corporate", "skyscraper", "enterprise", "consulting", "consultant",
      "management", "executive", "new york", "london", "singapore", "metropolis",
    ],
  },

  // Education, Academia, Law & Literature
  {
    url: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=85",
    categories: ["Education", "Career"],
    keywords: [
      "university", "college", "campus", "phd", "masters", "mba", "degree",
      "professor", "academic", "academia", "student", "study", "scholarship",
      "teacher", "teaching", "school",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1643451533573-ee364ba6e330?auto=format&fit=crop&w=1000&q=85",
    categories: ["Education", "Career", "Personal"],
    keywords: [
      "law", "lawyer", "attorney", "legal", "judge", "court", "policy",
      "politics", "diplomat", "books", "library", "author", "novelist",
      "literature", "publishing", "philosophy", "journalism",
    ],
  },

  // Startup, Entrepreneurship & Teamwork
  {
    url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career"],
    keywords: [
      "startup", "founder", "entrepreneur", "entrepreneurship", "ceo",
      "co-founder", "venture", "bootstrap", "innovation", "product",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Relationships"],
    keywords: [
      "product manager", "leadership", "team", "strategy", "collaboration",
      "workshop", "mentor", "coaching", "hr", "nonprofit", "community",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career"],
    keywords: [
      "office", "workspace", "agency", "marketing", "branding", "ecommerce",
      "digital", "studio",
    ],
  },

  // Space, Astronomy & Aviation
  {
    url: "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1000&q=85",
    categories: ["Career", "Education"],
    keywords: [
      "space", "astronaut", "nasa", "spacex", "rocket", "orbit", "satellites",
      "astro", "astrophysics", "astronomy", "cosmos", "mars", "pilot", "aviation",
    ],
  },

  // Nature, Environment, Marine & Outdoors
  {
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=85",
    categories: ["Location", "Lifestyle", "Personal"],
    keywords: [
      "nature", "mountain", "mountains", "forest", "environment", "ecology",
      "sustainability", "climate", "conservation", "park", "hiking", "outdoor",
      "marine", "ocean", "water", "lake", "river", "farm", "agriculture",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=85",
    categories: ["Location", "Lifestyle"],
    keywords: [
      "switzerland", "alps", "alpine", "europe", "nordic", "scandinavia",
      "snow", "travel", "expedition", "adventure", "abroad",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1000&q=85",
    categories: ["Lifestyle", "Personal", "Location"],
    keywords: [
      "cabin", "peace", "peaceful", "quiet", "mindfulness", "retreat",
      "sanctuary", "countryside", "rural", "homestead", "simple life",
    ],
  },

  // Cities & Travel (Japan, Urban, Coastal)
  {
    url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=85",
    categories: ["Location", "Lifestyle"],
    keywords: [
      "japan", "tokyo", "kyoto", "asia", "temple", "culture", "cultural",
      "immersion", "heritage", "expat",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85",
    categories: ["Location", "Career"],
    keywords: [
      "city", "night", "nightlife", "urban", "relocate", "relocation",
      "move", "abroad", "downtown", "tokyo", "seoul", "paris",
    ],
  },

  // Sports, Fitness & Athletics
  {
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85",
    categories: ["Personal", "Lifestyle", "Career"],
    keywords: [
      "fitness", "gym", "sport", "sports", "athlete", "athletic", "training",
      "coach", "marathon", "running", "basketball", "soccer", "tennis",
      "yoga", "crossfit", "olympic",
    ],
  },

  // Lifestyle, Relationships & Home
  {
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=85",
    categories: ["Relationships", "Lifestyle", "Personal"],
    keywords: [
      "home", "living", "family", "marriage", "relationship", "partner",
      "balance", "work life", "domestic", "interior", "apartment",
    ],
  },
  {
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85",
    categories: ["Relationships", "Career", "Education"],
    keywords: [
      "friends", "community", "social", "networking", "teamwork", "colleagues",
      "partnership", "people",
    ],
  },
];

const CATEGORY_DEFAULTS = {
  Career: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=85",
  Education: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1000&q=85",
  Relationships: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85",
  Location: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1000&q=85",
  Lifestyle: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=85",
  Personal: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1000&q=85",
};

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasKeyword(text, kw) {
  if (!text) return false;
  const escaped = kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function scorePhotoEntry(entry, primaryText, secondaryText, category, usedUrls) {
  let score = 0;

  for (const kw of entry.keywords) {
    const isPhrase = kw.includes(" ");
    if (hasKeyword(primaryText, kw)) {
      score += isPhrase ? 10 : 6;
    } else if (hasKeyword(secondaryText, kw)) {
      score += isPhrase ? 5 : 3;
    }
  }

  if (category && entry.categories.includes(category)) {
    score += 1;
  }

  // Prefer distinct images across realities in the same universe
  if (usedUrls && usedUrls.has(entry.url)) {
    score -= 4;
  }

  return score;
}

/**
 * Strict validator for remote image URLs (HTTPS only, valid hostname, no credentials).
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidHttpsUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      Boolean(parsed.hostname) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

/**
 * Picks the best-matching photo URL for a reality or universe.
 *
 * @param {object} target - Reality or universe object
 * @param {object} [context] - Optional context (originalDecision, category, question)
 * @param {Set<string>} [usedUrls] - URLs already assigned in the same universe
 * @returns {string}
 */
export function resolveSubjectImage(target = {}, context = {}, usedUrls = null) {
  // If an explicit valid https image URL is already present, keep it
  if (isValidHttpsUrl(target.image)) {
    return target.image.trim();
  }

  const primaryText = normalizeText([
    target.imageQuery,
    target.career,
    target.industry,
    target.name,
    context.question,
  ].filter(Boolean).join(" "));

  const secondaryText = normalizeText([
    target.location,
    target.summary,
    target.originalDecision,
    context.originalDecision,
    target.events?.[0]?.title,
  ].filter(Boolean).join(" "));

  const category = target.category || context.category || "Career";

  let bestEntry = null;
  let bestScore = -Infinity;

  for (const entry of PHOTO_CATALOG) {
    const score = scorePhotoEntry(entry, primaryText, secondaryText, category, usedUrls);
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  // Require at least one keyword hit (score > 1 since category alone adds +1)
  if (bestEntry && bestScore > 1) {
    if (usedUrls) usedUrls.add(bestEntry.url);
    return bestEntry.url;
  }

  const fallback = CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS.Career;
  if (usedUrls) usedUrls.add(fallback);
  return fallback;
}
