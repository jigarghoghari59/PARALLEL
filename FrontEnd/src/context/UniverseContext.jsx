import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { universeService } from "../services/universeService";
import { Toast } from "../components/common/Toast";

const UniverseContext = createContext(null);
export const useUniverse = () => useContext(UniverseContext);

export const UniverseProvider = ({ children }) => {
  const [universes, setUniverses] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    const unsubscribe = universeService.onError?.((message) => {
      showToast(message, "error");
    });
    setUniverses(universeService.getAll());
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [showToast]);

  const sync = () => setUniverses(universeService.getAll());

  const create = (payload) => {
    const saved = universeService.save(payload);
    sync();
    if (!universeService.hasWriteError?.()) {
      showToast("Universe created and auto-saved to quantum memory");
    }
    return saved;
  };
  const update = (id, patch) => {
    universeService.update(id, patch);
    sync();
    if (!universeService.hasWriteError?.()) {
      showToast("Universe changes auto-saved");
    }
  };
  const addReality = (universeId, reality) => {
    const updated = universeService.addReality(universeId, reality);
    sync();
    if (!universeService.hasWriteError?.()) {
      showToast("Alternate branch auto-saved to universe");
    }
    return updated;
  };
  const remove = (id) => {
    universeService.remove(id);
    sync();
    if (!universeService.hasWriteError?.()) {
      showToast("Universe removed from quantum library", "info");
    }
  };
  const toggleBookmark = (id) => {
    const updated = universeService.toggleBookmark(id);
    sync();
    if (!universeService.hasWriteError?.()) {
      const isBookmarked = updated?.bookmarked;
      showToast(
        isBookmarked
          ? "Universe bookmarked to Archive"
          : "Universe removed from Bookmarks"
      );
    }
  };

  const getComparison = (universeId, realityIds) => {
    return universeService.getComparison(universeId, realityIds);
  };

  const saveComparison = (universeId, realityIds, comparisonData) => {
    const updated = universeService.saveComparison(universeId, realityIds, comparisonData);
    sync();
    return updated;
  };

  const addSimulation = (universeId, realityId, simulation) => {
    const updated = universeService.addSimulation(universeId, realityId, simulation);
    sync();
    if (!universeService.hasWriteError?.()) {
      showToast("Day simulation saved to quantum memory");
    }
    return updated;
  };

  // Compute stats — zero-safe
  const stats = {
    totalUniverses: universes.length,
    totalTimelines: universes.reduce(
      (a, u) => a + (u.realities?.length ?? 0),
      0
    ),
    totalDecisions: universes.length, // each universe = 1 decision
  };

  const activities = universeService.deriveActivities(universes);

  return (
    <UniverseContext.Provider
      value={{
        universes,
        create,
        update,
        addReality,
        remove,
        toggleBookmark,
        getComparison,
        saveComparison,
        addSimulation,
        stats,
        activities,
        refresh: sync,
        showToast,
      }}
    >
      {children}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </UniverseContext.Provider>
  );
};
