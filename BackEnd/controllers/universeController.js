// server/controllers/universeController.js
import crypto from "crypto";
import {
  generateRequestSchema,
  branchRequestSchema,
  simulateDayRequestSchema,
  compareRequestSchema,
  universeAiOutputSchema,
  branchAiOutputSchema,
  simulateDayAiOutputSchema,
  compareAiOutputSchema,
} from "../schemas/index.js";
import {
  SYSTEM_INSTRUCTION,
  buildGeneratePrompt,
  buildBranchPrompt,
  buildSimulateDayPrompt,
  buildComparePrompt,
} from "../services/promptBuilder.js";
import { generateJson } from "../services/geminiService.js";
import { resolveSubjectImage } from "../services/imageService.js";
import { createUniverse, deleteUniverse } from "../repositories/universeRepository.js";
import { createRealities } from "../repositories/realityRepository.js";
import { createTimelineEvents } from "../repositories/timelineRepository.js";

function makeId(prefix = "id") {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function generateUniverse(req, res, next) {
  try {
    const validatedInput = generateRequestSchema.parse(req.body);

    const prompt = buildGeneratePrompt(validatedInput);
    const aiOutput = await generateJson(prompt, SYSTEM_INSTRUCTION, universeAiOutputSchema);

    const universeId = makeId("uni");
    const now = Date.now();
    const usedUrls = new Set();

    // Normalize realities & events
    const normalizedRealities = (aiOutput.universes || []).map((reality, index) => {
      const realityId = makeId("real");
      const isOriginal = index === 0;

      // Sort events chronologically and assign stable IDs + orders
      const sortedEvents = (reality.events || [])
        .map((evt) => ({
          ...evt,
          year: Number(evt.year) || new Date().getFullYear() + 1,
        }))
        .sort((a, b) => a.year - b.year)
        .map((evt, evtIdx) => ({
          id: makeId("evt"),
          order: evtIdx + 1,
          year: evt.year,
          age: evt.age,
          title: evt.title,
          description: evt.description,
          category: evt.category || "Milestone",
          skills: Array.isArray(evt.skills) ? evt.skills : [],
          opportunities: Array.isArray(evt.opportunities) ? evt.opportunities : [],
          challenges: Array.isArray(evt.challenges) ? evt.challenges : [],
          consequences: evt.consequences || "",
        }));

      return {
        id: realityId,
        universeId,
        name: reality.name,
        type: isOriginal ? "original" : "alternative",
        parentRealityId: null,
        parentEventId: null,
        summary: reality.summary,
        career: reality.career,
        industry: reality.industry || "General",
        location: reality.location || "Earth",
        skills: Array.isArray(reality.skills) ? reality.skills : [],
        opportunities: Array.isArray(reality.opportunities) ? reality.opportunities : [],
        challenges: Array.isArray(reality.challenges) ? reality.challenges : [],
        outcome: reality.outcome || "",
        image: resolveSubjectImage(
          reality,
          {
            originalDecision: validatedInput.originalDecision,
            category: validatedInput.category,
          },
          usedUrls
        ),
        events: sortedEvents,
        simulations: [],
      };
    });

    const universeImage = resolveSubjectImage(
      {
        originalDecision: validatedInput.originalDecision,
        category: validatedInput.category,
        imageQuery: aiOutput.universes?.[0]?.imageQuery || "",
        career: normalizedRealities[0]?.career || "",
        industry: normalizedRealities[0]?.industry || "",
      },
      {
        originalDecision: validatedInput.originalDecision,
        category: validatedInput.category,
      }
    );

    const uniTitle = validatedInput.originalDecision.slice(0, 48);
    const primaryRealityName = normalizedRealities[0]?.name || "Original Path";
    const altRealityName =
      normalizedRealities[1]?.name || normalizedRealities[0]?.name || "Alternative Path";
    const pathText = `${primaryRealityName} → ${altRealityName}`;
    const status = "original";
    const badgeColor = "sage";

    // Persist generated universe -> realities -> timeline_events under the verified user's RLS client
    let universeInserted = false;
    try {
      const universeRow = {
        id: universeId,
        user_id: req.user.id,
        title: uniTitle,
        original_decision: validatedInput.originalDecision,
        path_text: pathText,
        category: validatedInput.category,
        status,
        badge_color: badgeColor,
        duration_years: validatedInput.durationYears,
        image: universeImage,
      };
      await createUniverse(req.supabase, universeRow);
      universeInserted = true;

      if (normalizedRealities.length > 0) {
        const realityRows = normalizedRealities.map((reality) => ({
          id: reality.id,
          universe_id: universeId,
          parent_reality_id: reality.parentRealityId,
          parent_event_id: reality.parentEventId,
          name: reality.name,
          type: reality.type,
          summary: reality.summary,
          career: reality.career,
          industry: reality.industry,
          location: reality.location,
          skills: reality.skills,
          opportunities: reality.opportunities,
          challenges: reality.challenges,
          outcome: reality.outcome,
          image: reality.image,
        }));
        await createRealities(req.supabase, realityRows);
      }

      const eventRows = normalizedRealities.flatMap((reality) =>
        reality.events.map((evt) => ({
          id: evt.id,
          reality_id: reality.id,
          sort_order: evt.order,
          year: evt.year,
          age: evt.age ?? null,
          title: evt.title,
          description: evt.description,
          category: evt.category,
          skills: evt.skills,
          opportunities: evt.opportunities,
          challenges: evt.challenges,
          consequences: evt.consequences,
        }))
      );
      if (eventRows.length > 0) {
        await createTimelineEvents(req.supabase, eventRows);
      }
    } catch (persistErr) {
      console.error("[generateUniverse] Persistence failed:", {
        requestId: req.id,
        universeId,
        code: persistErr?.code,
        message: persistErr?.message,
      });

      if (universeInserted) {
        try {
          await deleteUniverse(req.supabase, universeId);
        } catch (rollbackErr) {
          console.error("[generateUniverse] Rollback failed:", {
            requestId: req.id,
            universeId,
            code: rollbackErr?.code,
            message: rollbackErr?.message,
          });
        }
      }

      const safeError = new Error("Failed to save generated universe. Please try again.");
      safeError.statusCode = 500;
      throw safeError;
    }

    const universe = {
      id: universeId,
      title: uniTitle,
      pathText,
      status,
      badgeColor,
      originalDecision: validatedInput.originalDecision,
      category: validatedInput.category,
      durationYears: validatedInput.durationYears,
      createdAt: now,
      bookmarked: false,
      image: universeImage,
      realities: normalizedRealities,
    };

    return res.status(200).json(universe);
  } catch (err) {
    next(err);
  }
}

export async function branchUniverse(req, res, next) {
  try {
    const validatedInput = branchRequestSchema.parse(req.body);

    const prompt = buildBranchPrompt(validatedInput);
    const aiOutput = await generateJson(prompt, SYSTEM_INSTRUCTION, branchAiOutputSchema);

    const realityId = makeId("real");

    // Normalize events starting from branch event year
    const sortedEvents = (aiOutput.events || [])
      .map((evt) => ({
        ...evt,
        year: Number(evt.year) || validatedInput.selectedEvent.year,
      }))
      .sort((a, b) => a.year - b.year)
      .map((evt, evtIdx) => ({
        id: evt.id || makeId("evt"),
        order: evtIdx + 1,
        year: evt.year,
        age: evt.age,
        title: evt.title,
        description: evt.description,
        category: evt.category || "Milestone",
        skills: Array.isArray(evt.skills) ? evt.skills : [],
        opportunities: Array.isArray(evt.opportunities) ? evt.opportunities : [],
        challenges: Array.isArray(evt.challenges) ? evt.challenges : [],
        consequences: evt.consequences || "",
      }));

    const childReality = {
      id: realityId,
      name: aiOutput.name,
      type: "alternative",
      parentRealityId: validatedInput.parentRealityId,
      parentEventId: validatedInput.parentEventId,
      summary: aiOutput.summary,
      career: aiOutput.career,
      industry: aiOutput.industry || "General",
      location: aiOutput.location || "Earth",
      skills: Array.isArray(aiOutput.skills) ? aiOutput.skills : [],
      opportunities: Array.isArray(aiOutput.opportunities) ? aiOutput.opportunities : [],
      challenges: Array.isArray(aiOutput.challenges) ? aiOutput.challenges : [],
      outcome: aiOutput.outcome || "",
      image: resolveSubjectImage(aiOutput, {
        originalDecision: validatedInput.originalDecision,
        question: validatedInput.question,
      }),
      events: sortedEvents,
      simulations: [],
    };

    return res.status(200).json({ reality: childReality });
  } catch (err) {
    next(err);
  }
}

export async function simulateDay(req, res, next) {
  try {
    const validatedInput = simulateDayRequestSchema.parse(req.body);

    const prompt = buildSimulateDayPrompt(validatedInput);
    const aiOutput = await generateJson(prompt, SYSTEM_INSTRUCTION, simulateDayAiOutputSchema);

    const simulation = {
      realityId: validatedInput.realityId,
      overview: {
        career: aiOutput.overview.career || validatedInput.reality.career,
        location: aiOutput.overview.location || validatedInput.reality.location,
        lifestyle: aiOutput.overview.lifestyle || "Balanced day in this alternate life.",
        happiness: aiOutput.overview.happiness || "Fictional 8/10",
        highlights: Array.isArray(aiOutput.overview.highlights) ? aiOutput.overview.highlights : [],
      },
      entries: (aiOutput.entries || []).map((entry) => ({
        time: entry.time,
        title: entry.title,
        description: entry.description,
        experience: entry.experience || "",
        important: Boolean(entry.important),
      })),
      generatedAt: Date.now(),
    };

    return res.status(200).json({ simulation });
  } catch (err) {
    next(err);
  }
}

export async function compareRealities(req, res, next) {
  try {
    const validatedInput = compareRequestSchema.parse(req.body);

    const prompt = buildComparePrompt(validatedInput);
    const aiOutput = await generateJson(prompt, SYSTEM_INSTRUCTION, compareAiOutputSchema);

    return res.status(200).json({
      realities: aiOutput.realities,
      takeaways: aiOutput.takeaways,
      finalSummary: aiOutput.finalSummary,
      disclaimer: "Speculative fiction ratings — illustrative AI-generated scores for creative exploration only.",
    });
  } catch (err) {
    next(err);
  }
}
