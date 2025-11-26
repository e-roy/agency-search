import { create } from "zustand";
import type { Candidate } from "@/lib/discovery/google";

interface SearchStore {
  accumulatedCandidates: Candidate[];
  isAccumulating: boolean;
  setAccumulating: (value: boolean) => void;
  addCandidates: (candidates: Candidate[]) => void;
  clearCandidates: () => void;
  getUniqueCandidates: () => Candidate[];
}

// Helper function to get unique ID for a candidate
function getCandidateId(candidate: Candidate): string {
  return candidate.placeId || `${candidate.lat},${candidate.lng}`;
}

// Helper function to deduplicate candidates
function deduplicateCandidates(
  existing: Candidate[],
  newCandidates: Candidate[]
): Candidate[] {
  const existingIds = new Set(existing.map(getCandidateId));
  const uniqueNew = newCandidates.filter(
    (candidate) => !existingIds.has(getCandidateId(candidate))
  );
  return [...existing, ...uniqueNew];
}

export const useSearchStore = create<SearchStore>((set, get) => ({
  accumulatedCandidates: [],
  isAccumulating: false,

  setAccumulating: (value: boolean) => {
    set({ isAccumulating: value });
    if (!value) {
      // Clear accumulated results when disabling
      set({ accumulatedCandidates: [] });
    }
  },

  addCandidates: (candidates: Candidate[]) => {
    if (!get().isAccumulating) return;
    
    set((state) => ({
      accumulatedCandidates: deduplicateCandidates(
        state.accumulatedCandidates,
        candidates
      ),
    }));
  },

  clearCandidates: () => {
    set({ accumulatedCandidates: [] });
  },

  getUniqueCandidates: () => {
    return get().accumulatedCandidates;
  },
}));

