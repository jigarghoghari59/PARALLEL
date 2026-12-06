// src/utils/realityUtils.js
const IMAGES = [
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
];

export const TIME_OPTIONS = ["All Time", "2026 - 2030", "Past 5 Years", "Milestones Only"];
export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export function realityImage(reality, index = 0) {
  return reality?.image || IMAGES[index % IMAGES.length];
}

export function matchesCategory(reality, universe, category) {
  if (!category || category === "All") return true;
  const c = category.toLowerCase();
  const hay = [reality?.category, reality?.industry, reality?.career, universe?.category]
    .map((v) => (v || "").toLowerCase());
  return hay.some((v) => v.includes(c)) || (reality?.events || []).some((e) => (e.category || "").toLowerCase() === c);
}

export function filterEventsByTime(events = [], timeFilter = "All Time") {
  const now = new Date().getFullYear();
  if (timeFilter === "2026 - 2030") return events.filter((e) => e.year >= 2026 && e.year <= 2030);
  if (timeFilter === "Past 5 Years") return events.filter((e) => e.year >= now - 5 && e.year <= now);
  if (timeFilter === "Milestones Only")
    return events.filter((e) => ["milestone", "achievement", "legacy"].includes((e.category || "").toLowerCase()));
  return events;
}

export function categoryCounts(universe, categories) {
  const counts = {};
  categories.forEach((c) => {
    counts[c] = (universe?.realities || []).filter((r) => matchesCategory(r, universe, c)).length;
  });
  return counts;
}

export function skillOverlap(a, b) {
  const sa = new Set((a?.skills || []).map((s) => s.toLowerCase()));
  const sb = new Set((b?.skills || []).map((s) => s.toLowerCase()));
  if (sa.size === 0 && sb.size === 0) return { shared: [], pct: 0 };
  const shared = [...sa].filter((s) => sb.has(s));
  const union = new Set([...sa, ...sb]).size;
  return { shared, pct: Math.round((shared.length / union) * 100) };
}

export function eventsOf(reality) {
  return [...(reality?.events || [])].sort((x, y) => (x.year || 0) - (y.year || 0));
}
