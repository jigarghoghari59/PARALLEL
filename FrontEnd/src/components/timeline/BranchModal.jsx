// src/components/timeline/BranchModal.jsx
import React, { useState, useEffect } from "react";
import { GitBranch, Clock, GitFork, AlertCircle, RefreshCw, ArrowRight } from "lucide-react";
import { Modal } from "../common/Modal";
import { api } from "../../services/apiClient";
import { useUniverse } from "../../context/UniverseContext";
import { getSubjectImage } from "../../utils/subjectImage";

const LOADING_STEPS = [
  "Anchoring timeline to selected milestone…",
  "Calculating divergent probability vectors…",
  "Synthesizing alternate career trajectory with Gemini…",
  "Finalizing child reality branch…",
];

export const BranchModal = ({
  open,
  isOpen,
  onClose,
  universe,
  initialReality,
  initialEvent,
  parentNodeData,
  universeId,
  onSuccess,
}) => {
  const { universes, addReality } = useUniverse();
  const isModalOpen = Boolean(open ?? isOpen);

  const activeUniverse = universe || universes?.find((u) => u.id === universeId) || null;
  const targetUniverseId = activeUniverse?.id || universeId;
  const realities = activeUniverse?.realities || [];

  const defaultRealityId =
    initialReality?.id ||
    parentNodeData?.reality?.id ||
    (realities.length > 0 ? realities[0].id : "");

  const [selectedRealityId, setSelectedRealityId] = useState(defaultRealityId);
  const [selectedEventId, setSelectedEventId] = useState(initialEvent?.id || "");
  const [question, setQuestion] = useState("");
  const [durationYears, setDurationYears] = useState(10);

  const [loading, setLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isModalOpen) {
      setError(null);
      setLoading(false);
      return;
    }
    if (initialReality?.id) {
      setSelectedRealityId(initialReality.id);
    } else if (parentNodeData?.reality?.id) {
      setSelectedRealityId(parentNodeData.reality.id);
    } else if (realities.length > 0 && !selectedRealityId) {
      setSelectedRealityId(realities[0].id);
    }

    if (initialEvent?.id) {
      setSelectedEventId(initialEvent.id);
    }
  }, [isModalOpen, initialReality, initialEvent, parentNodeData]);

  const activeReality =
    realities.find((r) => r.id === selectedRealityId) || realities[0] || null;

  const activeEvents = activeReality?.events || [];

  useEffect(() => {
    if (!isModalOpen) return;
    if (activeEvents.length > 0) {
      const exists = activeEvents.some((e) => e.id === selectedEventId);
      if (!exists) {
        setSelectedEventId(activeEvents[0].id);
      }
    } else {
      setSelectedEventId("");
    }
  }, [isModalOpen, selectedRealityId, activeEvents, selectedEventId]);

  const activeEvent =
    activeEvents.find((e) => e.id === selectedEventId) || activeEvents[0] || null;

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [loading]);

  const handleRealityChange = (e) => {
    const newRealityId = e.target.value;
    setSelectedRealityId(newRealityId);
    const targetReality = realities.find((r) => r.id === newRealityId);
    if (targetReality?.events?.length > 0) {
      setSelectedEventId(targetReality.events[0].id);
    } else {
      setSelectedEventId("");
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || trimmedQuestion.length < 5) {
      setError("Please enter a turning question of at least 5 characters.");
      return;
    }

    if (trimmedQuestion.length > 500) {
      setError("Branch question cannot exceed 500 characters.");
      return;
    }

    if (!activeReality || !activeEvent) {
      setError("Please select both a parent reality and an event to branch from.");
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStepIndex(0);

    try {
      const payload = {
        originalDecision: (activeUniverse?.originalDecision || "").slice(0, 500),
        parentRealityId: activeReality.id,
        parentEventId: activeEvent.id,
        selectedReality: {
          name: activeReality.name || "Parent Reality",
          summary: activeReality.summary || "",
          career: activeReality.career || "",
        },
        selectedEvent: {
          id: activeEvent.id,
          year: Number(activeEvent.year),
          ...(activeEvent.age !== undefined && activeEvent.age !== null ? { age: Number(activeEvent.age) } : {}),
          title: activeEvent.title || "",
          description: activeEvent.description || "",
        },
        existingTimeline: (activeReality.events || []).map((evt) => ({
          year: Number(evt.year),
          title: evt.title || "",
        })),
        question: trimmedQuestion,
        durationYears: Number(durationYears) || 5,
      };

      const response = await api.branchUniverse(payload);

      // Handle crisis intervention response
      if (response?.crisis) {
        setError(response.message || "Crisis support information displayed.");
        setLoading(false);
        return;
      }

      const childReality = response?.reality;
      if (!childReality) {
        throw new Error("Invalid response received from multiverse engine.");
      }

      // Ensure parent-child lineage, universeId, and subject-matched image
      childReality.parentRealityId = childReality.parentRealityId || activeReality.id;
      childReality.parentEventId = childReality.parentEventId || activeEvent.id;
      if (targetUniverseId) {
        childReality.universeId = targetUniverseId;
      }
      childReality.image =
        childReality.image ||
        getSubjectImage(childReality, {
          originalDecision: activeUniverse?.originalDecision || "",
          category: activeUniverse?.category || "Career",
          question: trimmedQuestion,
        });

      addReality(targetUniverseId, childReality);

      setLoading(false);
      setQuestion("");
      onClose?.();
      onSuccess?.(childReality);
    } catch (err) {
      console.error("[BranchModal] Branch generation error:", err);
      setError(
        err.message ||
          "Failed to branch timeline. Please verify server connection and try again."
      );
      setLoading(false);
    }
  };

  return (
    <Modal
      open={isModalOpen}
      onClose={loading ? undefined : onClose}
      title=""
      maxWidth="max-w-xl"
      className="bg-card border border-rule"
    >
      {/* Header Banner */}
      <div className="relative px-4 pt-4 pb-3 sm:px-6 sm:pt-6 sm:pb-4 border-b border-rule bg-gradient-to-b from-white/[0.04] to-transparent overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent pointer-events-none" />
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-surface border border-accent/30 flex items-center justify-center text-accent">
            <GitBranch size={15} aria-hidden="true" />
          </div>
          <span className="text-xs font-semibold text-accent">
            Branch alternate reality
          </span>
        </div>
        <h2 className="text-xl font-bold text-ink tracking-tight">
          Create divergent timeline
        </h2>
        <p className="text-xs text-muted mt-1 leading-relaxed">
          Introduce a new choice or unexpected event to spawn a completely new alternate life trajectory.
        </p>
      </div>

      <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Branch Origin Anchor Card */}
        <div className="bg-surface border border-rule rounded-card p-3 sm:p-4 space-y-3 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
          <div className="text-xs font-semibold text-muted flex items-center gap-1.5">
            <Clock size={12} className="text-accent" aria-hidden="true" />
            <span>Branching anchor point</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="parent-reality-select" className="block text-xs text-muted mb-1 font-medium">
                Parent reality:
              </label>
              <select
                id="parent-reality-select"
                disabled={loading}
                value={selectedRealityId}
                onChange={handleRealityChange}
                className="w-full min-w-0 min-h-[44px] md:min-h-0 bg-surface border border-rule focus:border-accent rounded-input px-3 py-2 text-base md:text-xs text-ink outline-none transition-colors"
              >
                {realities.map((r, i) => (
                  <option key={r.id} value={r.id} className="bg-paper text-ink">
                    {r.name || `Reality ${i + 1}`} ({r.career || r.industry || "Career"})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="starting-event-select" className="block text-xs text-muted mb-1 font-medium">
                Starting event (year):
              </label>
              <select
                id="starting-event-select"
                disabled={loading}
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full min-w-0 min-h-[44px] md:min-h-0 bg-surface border border-rule focus:border-accent rounded-input px-3 py-2 text-base md:text-xs text-ink outline-none transition-colors"
              >
                {activeEvents.map((evt) => (
                  <option key={evt.id} value={evt.id} className="bg-paper text-ink">
                    {evt.year}: {evt.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeEvent && (
            <div className="pt-2 border-t border-rule text-xs text-muted flex items-center gap-1.5 min-w-0">
              <span className="text-accent font-medium shrink-0">Point of divergence:</span>
              <span className="text-ink font-semibold truncate min-w-0">
                {activeEvent.year}: {activeEvent.title}
              </span>
            </div>
          )}
        </div>

        {/* What If Question Input */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label htmlFor="branch-question-input" className="text-xs font-bold text-ink flex items-center gap-1.5">
              <GitFork size={13} className="text-accent" aria-hidden="true" />
              <span>What if…? (The turning question)</span>
            </label>
            <span
              className={`text-xs ${
                question.length > 500
                  ? "text-error"
                  : question.length >= 5
                  ? "text-accent"
                  : "text-muted"
              }`}
            >
              {question.length}/500
            </span>
          </div>

          <textarea
            id="branch-question-input"
            rows={3}
            disabled={loading}
            maxLength={500}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. What if I accepted an international fellowship in bio-robotics? or What if I joined an early AI startup instead?"
            className="w-full min-h-[44px] md:min-h-0 bg-card border border-rule focus:border-accent rounded-card px-4 py-3 text-base md:text-xs text-ink placeholder:text-muted/50 outline-none resize-none transition-colors"
          />
        </div>

        {/* Duration selector */}
        <div className="flex flex-col items-start sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-rule rounded-card px-4 py-3 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
          <div>
            <div className="text-xs font-semibold text-ink">Branch horizon</div>
            <div className="text-xs text-muted">How many years into this alternate path to simulate</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[5, 10, 20].map((yrs) => (
              <button
                key={yrs}
                type="button"
                disabled={loading}
                onClick={() => setDurationYears(yrs)}
                className={`px-3 py-1 min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 flex items-center justify-center rounded-md text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus ${
                  durationYears === yrs
                    ? "bg-accent text-accent-ink font-semibold"
                    : "bg-card border border-rule hover:border-white/20 text-muted hover:text-ink"
                }`}
              >
                {yrs} Yrs
              </button>
            ))}
          </div>
        </div>

        {/* Speculative Fiction Disclaimer */}
        <div className="p-2.5 rounded-card bg-surface border border-rule text-xs text-muted leading-relaxed flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" aria-hidden="true" />
          <span>
            Speculative fiction generated by AI. Outcomes are hypothetical simulations, not guaranteed predictions.
          </span>
        </div>

        {/* Loading Progress Bar & Message */}
        {loading && (
          <div className="p-4 rounded-card bg-surface border border-accent/30 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-accent">
              <RefreshCw size={15} className="motion-safe:animate-spin text-accent" aria-hidden="true" />
              <span>{LOADING_STEPS[loadingStepIndex]}</span>
            </div>
            <div className="w-full bg-paper h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-accent h-full rounded-full"
                style={{
                  width: `${((loadingStepIndex + 1) / LOADING_STEPS.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-card bg-error/10 border border-error/30 text-xs text-ink flex items-start gap-2.5">
            <AlertCircle size={15} className="text-error shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0 break-words leading-relaxed">{error}</div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 min-h-[44px] md:min-h-0 rounded-lg bg-surface border border-rule hover:border-accent/40 text-xs text-muted hover:text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleSubmit}
            className="px-5 py-2 min-h-[44px] md:min-h-0 rounded-lg bg-accent hover:bg-accent-muted text-accent-ink font-semibold text-xs flex items-center justify-center gap-2 transition-colors active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-normal sm:whitespace-nowrap text-center focus-visible:outline-2 focus-visible:outline-focus"
          >
            {loading ? (
              <>
                <RefreshCw size={13} className="motion-safe:animate-spin" aria-hidden="true" />
                <span>Simulating branch…</span>
              </>
            ) : (
              <>
                <span>Create alternate reality</span>
                <ArrowRight size={13} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
