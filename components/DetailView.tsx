"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Candidate } from "@/lib/discovery/google";

interface DetailViewProps {
  candidate: Candidate;
}

export function DetailView({ candidate }: DetailViewProps) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{candidate.name}</CardTitle>
          {candidate.currentOpeningHours?.openNow !== undefined && (
            <span
              className={`text-xs px-2 py-1 rounded font-semibold ${
                candidate.currentOpeningHours.openNow
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {candidate.currentOpeningHours.openNow ? "Open Now" : "Closed"}
            </span>
          )}
        </div>
        {candidate.primaryTypeDisplayName && (
          <p className="text-sm text-muted-foreground">
            {candidate.primaryTypeDisplayName}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address */}
        <div>
          <h4 className="text-sm font-semibold mb-1">Address</h4>
          <p className="text-sm text-muted-foreground">{candidate.address}</p>
        </div>

        {/* Rating & Price */}
        {(candidate.rating || candidate.priceLevel) && (
          <div>
            <h4 className="text-sm font-semibold mb-1">Rating & Price</h4>
            <div className="flex items-center gap-3 text-sm">
              {candidate.rating && (
                <div>
                  ⭐ {candidate.rating.toFixed(1)}
                  {candidate.userRatingsTotal && (
                    <span className="text-muted-foreground ml-1">
                      ({candidate.userRatingsTotal} reviews)
                    </span>
                  )}
                </div>
              )}
              {candidate.priceLevel && (
                <span className="text-muted-foreground">
                  {candidate.priceLevel}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Contact */}
        {(candidate.nationalPhoneNumber || candidate.websiteUri) && (
          <div>
            <h4 className="text-sm font-semibold mb-1">Contact</h4>
            <div className="space-y-1">
              {candidate.nationalPhoneNumber && (
                <p className="text-sm">
                  📞{" "}
                  <a
                    href={`tel:${candidate.nationalPhoneNumber}`}
                    className="text-primary hover:underline"
                  >
                    {candidate.nationalPhoneNumber}
                  </a>
                </p>
              )}
              {candidate.websiteUri && (
                <p className="text-sm">
                  🌐{" "}
                  <a
                    href={candidate.websiteUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Visit Website
                  </a>
                </p>
              )}
              {candidate.googleMapsUri && (
                <p className="text-sm">
                  📍{" "}
                  <a
                    href={candidate.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    View on Google Maps
                  </a>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Hours */}
        {candidate.currentOpeningHours?.weekdayDescriptions && (
          <div>
            <h4 className="text-sm font-semibold mb-1">Hours</h4>
            <div className="space-y-0.5">
              {candidate.currentOpeningHours.weekdayDescriptions.map(
                (day, idx) => (
                  <p key={idx} className="text-xs text-muted-foreground">
                    {day}
                  </p>
                )
              )}
            </div>
          </div>
        )}

        {/* Description */}
        {candidate.editorialSummary && (
          <div>
            <h4 className="text-sm font-semibold mb-1">About</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {candidate.editorialSummary}
            </p>
          </div>
        )}

        {/* Reviews */}
        {candidate.reviews && candidate.reviews.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2">Recent Reviews</h4>
            <div className="space-y-3">
              {candidate.reviews.map((review, idx) => (
                <div key={idx} className="border-l-2 border-primary/20 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">
                      {review.authorName}
                    </span>
                    <span className="text-xs">⭐ {review.rating}</span>
                    <span className="text-xs text-muted-foreground">
                      • {review.relativeTime}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">
                    {review.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Business Status */}
        {candidate.businessStatus && candidate.businessStatus !== "OPERATIONAL" && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground">
              Status: {candidate.businessStatus}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

