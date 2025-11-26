"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Candidate } from "@/lib/discovery/google";

interface ResultsListProps {
  candidates: Candidate[];
  selectedCandidateId?: string;
  onCandidateSelect?: (candidate: Candidate) => void;
}

// Function to convert candidates to CSV
function exportToCSV(candidates: Candidate[]) {
  if (candidates.length === 0) return;

  // Define CSV headers
  const headers = [
    "Name",
    "Address",
    "Latitude",
    "Longitude",
    "Rating",
    "User Ratings Total",
    "Primary Type",
    "Price Level",
    "Business Status",
    "Open Now",
    "Website",
    "Phone (National)",
    "Phone (International)",
    "Google Maps URI",
    "Place ID",
  ];

  // Convert candidates to CSV rows
  const rows = candidates.map((candidate) => {
    return [
      candidate.name || "",
      candidate.address || "",
      candidate.lat?.toString() || "",
      candidate.lng?.toString() || "",
      candidate.rating?.toString() || "",
      candidate.userRatingsTotal?.toString() || "",
      candidate.primaryTypeDisplayName || candidate.primaryType || "",
      candidate.priceLevel || "",
      candidate.businessStatus || "",
      candidate.currentOpeningHours?.openNow !== undefined
        ? candidate.currentOpeningHours.openNow
          ? "Yes"
          : "No"
        : "",
      candidate.websiteUri || "",
      candidate.nationalPhoneNumber || "",
      candidate.internationalPhoneNumber || "",
      candidate.googleMapsUri || "",
      candidate.placeId || "",
    ];
  });

  // Escape CSV values (handle commas, quotes, newlines)
  const escapeCSV = (value: string) => {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  // Combine headers and rows
  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\n");

  // Create blob and download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `search-results-${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ResultsList({
  candidates,
  selectedCandidateId,
  onCandidateSelect,
}: ResultsListProps) {
  if (candidates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No results found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col" style={{ maxHeight: "350px" }}>
      <CardHeader className="shrink-0 pb-2 pt-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Results ({candidates.length})</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToCSV(candidates)}
            className="text-xs"
          >
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto min-h-0 pt-0">
        <div className="space-y-1.5">
          {candidates.map((candidate, index) => {
            const candidateId =
              candidate.placeId || `${candidate.lat},${candidate.lng}`;
            const isSelected = selectedCandidateId === candidateId;

            return (
              <div
                key={candidateId}
                onClick={() => onCandidateSelect?.(candidate)}
                className={`p-2 rounded border cursor-pointer transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-accent"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-0.5">
                  <h3 className="font-semibold text-xs flex-1 leading-tight">{candidate.name}</h3>
                  {candidate.currentOpeningHours?.openNow !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded leading-none ${
                      candidate.currentOpeningHours.openNow 
                        ? "bg-green-100 text-green-700" 
                        : "bg-red-100 text-red-700"
                    }`}>
                      {candidate.currentOpeningHours.openNow ? "Open" : "Closed"}
                    </span>
                  )}
                </div>
                
                <p className="text-[11px] text-muted-foreground mb-1 line-clamp-1">
                  {candidate.address}
                </p>
                
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {candidate.rating && (
                    <div className="flex items-center gap-0.5">
                      <span>⭐ {candidate.rating.toFixed(1)}</span>
                      {candidate.userRatingsTotal && (
                        <span className="text-muted-foreground">
                          ({candidate.userRatingsTotal})
                        </span>
                      )}
                    </div>
                  )}
                  
                  {candidate.primaryTypeDisplayName && (
                    <span className="text-muted-foreground">
                      • {candidate.primaryTypeDisplayName}
                    </span>
                  )}
                  
                  {candidate.priceLevel && (
                    <span className="text-muted-foreground">
                      • {candidate.priceLevel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

