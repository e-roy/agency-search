"use client";

import { useState } from "react";
import { SearchForm } from "@/components/SearchForm";
import { MapPane } from "@/components/MapPane";
import { ResultsList } from "@/components/ResultsList";
import { DetailView } from "@/components/DetailView";
import type { Candidate } from "@/lib/discovery/google";
import { toast } from "sonner";
import { useSearchStore } from "@/lib/store/search-store";

export default function HomePage() {
  const [city, setCity] = useState("");
  const [radiusKm, setRadiusKm] = useState("30");
  const [query, setQuery] = useState("digital marketing");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    center: { lat: number; lng: number };
    candidates: Candidate[];
  } | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<
    string | undefined
  >(undefined);

  const {
    isAccumulating,
    setAccumulating,
    addCandidates,
    getUniqueCandidates,
  } = useSearchStore();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!city.trim()) {
      toast.error("City is required");
      return;
    }

    const radius = Number(radiusKm);
    if (isNaN(radius) || radius < 1 || radius > 500) {
      toast.error("Radius must be between 1 and 500 km");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSelectedCandidateId(undefined);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          radiusKm: radius,
          query: query || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Search failed");
      }

      const result = await response.json();
      console.log("Search result:", result);
      console.log("Candidates:", result.candidates);

      // Add to store if accumulating
      if (isAccumulating) {
        addCandidates(result.candidates);
        const allCandidates = getUniqueCandidates();
        setData({
          ...result,
          candidates: allCandidates,
        });
        const newCount = result.candidates.length;
        const totalCount = allCandidates.length;
        toast.success(
          `Found ${newCount} new result(s). Total: ${totalCount} unique result(s)`
        );
      } else {
        setData(result);
        toast.success(`Found ${result.candidates.length} result(s)`);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );

  const handleCandidateSelect = (candidate: Candidate) => {
    const candidateId =
      candidate.placeId || `${candidate.lat},${candidate.lng}`;
    setSelectedCandidateId(candidateId);
    setSelectedCandidate(candidate);
  };

  const handleSearchHere = async (newCenter: { lat: number; lng: number }) => {
    const radius = Number(radiusKm);
    if (isNaN(radius) || radius < 1 || radius > 500) {
      toast.error("Radius must be between 1 and 500 km");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSelectedCandidateId(undefined);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: newCenter.lat,
          lng: newCenter.lng,
          radiusKm: radius,
          query: query || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Search failed");
      }

      const result = await response.json();

      // Add to store if accumulating
      if (isAccumulating) {
        addCandidates(result.candidates);
        const allCandidates = getUniqueCandidates();
        setData({
          ...result,
          candidates: allCandidates,
        });
        const newCount = result.candidates.length;
        const totalCount = allCandidates.length;
        toast.success(
          `Found ${newCount} new result(s). Total: ${totalCount} unique result(s)`
        );
      } else {
        setData(result);
        toast.success(`Found ${result.candidates.length} result(s)`);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        {error && (
          <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-60px)]">
          <div className="flex flex-col space-y-3 overflow-hidden">
            <SearchForm
              city={city}
              radiusKm={radiusKm}
              query={query}
              onCityChange={setCity}
              onRadiusChange={setRadiusKm}
              onQueryChange={setQuery}
              onSubmit={handleSearch}
              isLoading={isLoading}
              accumulateResults={isAccumulating}
              onAccumulateChange={setAccumulating}
            />
            {data && (
              <div className="flex-1 overflow-y-auto space-y-3">
                {isAccumulating && getUniqueCandidates().length > 0 && (
                  <div className="text-xs text-muted-foreground px-2 py-1 bg-muted/50 rounded">
                    Accumulated: {getUniqueCandidates().length} unique results
                  </div>
                )}
                <ResultsList
                  candidates={data.candidates}
                  selectedCandidateId={selectedCandidateId}
                  onCandidateSelect={handleCandidateSelect}
                />
                {selectedCandidate && (
                  <DetailView candidate={selectedCandidate} />
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {data ? (
              <MapPane
                center={data.center}
                radiusKm={Number(radiusKm) || 30}
                candidates={data.candidates}
                selectedCandidateId={selectedCandidateId}
                onCandidateSelect={handleCandidateSelect}
                onSearchHere={handleSearchHere}
              />
            ) : (
              <div className="w-full h-full rounded-lg border bg-muted/30 flex items-center justify-center">
                <p className="text-muted-foreground">
                  Enter search parameters and click Search to view results on
                  the map
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
