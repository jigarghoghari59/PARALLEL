import test from "node:test";
import assert from "node:assert/strict";
import { resolveSubjectImage } from "../BackEnd/services/imageService.js";

test("resolveSubjectImage matches distinct subjects accurately", () => {
  const chefImg = resolveSubjectImage({
    name: "Michelin Chef",
    career: "Executive Chef",
    industry: "Culinary",
    imageQuery: "chef restaurant kitchen",
  });
  const doctorImg = resolveSubjectImage({
    name: "Surgeon Path",
    career: "Neurosurgeon",
    industry: "Healthcare",
    imageQuery: "medical doctor hospital",
  });
  const pianoImg = resolveSubjectImage({
    name: "Concert Pianist",
    career: "Classical Pianist",
    industry: "Music",
    imageQuery: "piano concert stage",
  });
  const financeImg = resolveSubjectImage({
    name: "Quant Trader",
    career: "Financial Analyst",
    industry: "Finance",
    imageQuery: "stock market trading",
  });

  assert.match(chefImg, /^https:\/\/images\.unsplash\.com\/photo-/);
  assert.match(doctorImg, /^https:\/\/images\.unsplash\.com\/photo-/);
  assert.match(pianoImg, /^https:\/\/images\.unsplash\.com\/photo-/);
  assert.match(financeImg, /^https:\/\/images\.unsplash\.com\/photo-/);

  const unique = new Set([chefImg, doctorImg, pianoImg, financeImg]);
  assert.equal(unique.size, 4);
});

test("resolveSubjectImage avoids substring false positives like art in startup", () => {
  const startupImg = resolveSubjectImage({
    name: "Startup Founder",
    career: "CEO",
    industry: "Tech",
  });
  const artImg = resolveSubjectImage({
    name: "Fine Artist",
    career: "Painter",
    industry: "Art",
  });

  assert.notEqual(startupImg, artImg);
});

test("resolveSubjectImage prefers distinct URLs when usedUrls is tracked", () => {
  const used = new Set();
  const first = resolveSubjectImage(
    { name: "Path A", career: "Chef", industry: "Food" },
    { category: "Career" },
    used
  );
  const second = resolveSubjectImage(
    { name: "Path B", career: "Baker", industry: "Bakery" },
    { category: "Career" },
    used
  );

  assert.notEqual(first, second);
  assert.equal(used.size, 2);
});
