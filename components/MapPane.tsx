"use client";

import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "@/lib/maps-loader";
import { Button } from "@/components/ui/button";
import type { Candidate } from "@/lib/discovery/google";

interface MapPaneProps {
  center: { lat: number; lng: number };
  radiusKm: number;
  candidates: Candidate[];
  selectedCandidateId?: string;
  onCandidateSelect?: (candidate: Candidate) => void;
  onSearchHere?: (center: { lat: number; lng: number }) => void;
}

export function MapPane({
  center,
  radiusKm,
  candidates,
  selectedCandidateId,
  onCandidateSelect,
  onSearchHere,
}: MapPaneProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowsRef = useRef<google.maps.InfoWindow[]>([]);
  const centerMarkerRef = useRef<google.maps.Marker | null>(null);
  const circleRef = useRef<google.maps.Circle | null>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [showSearchButton, setShowSearchButton] = useState(false);

  // Initialize map - only once when component mounts and we have center
  useEffect(() => {
    if (!mapRef.current || !center.lat || !center.lng || map) return;

    let isMounted = true;

    setIsLoading(true);
    setError(null);

    console.log("Initializing map with center:", center);

    loadGoogleMaps()
      .then(() => {
        if (!isMounted || !mapRef.current) return;

        if (!window.google?.maps) {
          throw new Error("Google Maps API not loaded");
        }

        console.log("Google Maps API loaded, creating map");

        const newMap = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: radiusKm > 50 ? 10 : 12,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        });

        console.log("Map created successfully");
        setMap(newMap);
        setIsLoading(false);

        // Trigger resize after a short delay to ensure map renders properly
        setTimeout(() => {
          if (window.google?.maps && newMap) {
            window.google.maps.event.trigger(newMap, "resize");
          }
        }, 100);
      })
      .catch((err) => {
        if (!isMounted) return;
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load map";
        console.error("Map loading error:", err);
        setError(errorMessage);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center.lat, center.lng]);

  // Update center marker and circle when center/radius changes
  useEffect(() => {
    if (!map || !window.google?.maps) return;

    console.log("Updating center marker and circle");

    // Remove existing center marker
    if (centerMarkerRef.current) {
      centerMarkerRef.current.setMap(null);
    }

    // Remove existing circle
    if (circleRef.current) {
      circleRef.current.setMap(null);
    }

    // Create center marker
    centerMarkerRef.current = new window.google.maps.Marker({
      position: center,
      map,
      title: "Search Center",
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#4285F4",
        fillOpacity: 1,
        strokeColor: "#FFFFFF",
        strokeWeight: 2,
      },
    });

    // Create radius circle
    circleRef.current = new window.google.maps.Circle({
      strokeColor: "#4285F4",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "#4285F4",
      fillOpacity: 0.15,
      map,
      center,
      radius: radiusKm * 1000, // Convert km to meters
    });

    // Update map center
    map.setCenter(center);

    // Fit map to show circle
    const bounds = circleRef.current.getBounds();
    if (bounds) {
      map.fitBounds(bounds);
    }
  }, [map, center, radiusKm]);

  // Update candidate markers
  useEffect(() => {
    if (!map || !window.google?.maps || !candidates.length) return;

    console.log("Creating markers for", candidates.length, "candidates");

    // Clear existing markers and info windows
    markersRef.current.forEach((marker) => marker.setMap(null));
    infoWindowsRef.current.forEach((infoWindow) => infoWindow.close());
    markersRef.current = [];
    infoWindowsRef.current = [];

    // Create markers for each candidate
    candidates.forEach((candidate) => {
      // Validate coordinates
      if (
        !candidate.lat ||
        !candidate.lng ||
        isNaN(candidate.lat) ||
        isNaN(candidate.lng)
      ) {
        console.warn("Invalid coordinates for candidate:", candidate);
        return;
      }

      const candidateId =
        candidate.placeId || `${candidate.lat},${candidate.lng}`;
      const isSelected = selectedCandidateId === candidateId;

      // Create blue pin icon for selected markers
      const bluePinIcon = isSelected
        ? {
            url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
              <svg width="24" height="40" viewBox="0 0 24 40" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.373 0 0 5.373 0 12c0 8.5 12 28 12 28s12-19.5 12-28C24 5.373 18.627 0 12 0z" fill="#4285F4"/>
                <circle cx="12" cy="12" r="6" fill="#FFFFFF"/>
              </svg>
            `)}`,
            scaledSize: new window.google.maps.Size(24, 40),
            anchor: new window.google.maps.Point(12, 40),
          }
        : undefined;

      const marker = new window.google.maps.Marker({
        position: { lat: candidate.lat, lng: candidate.lng },
        map,
        title: candidate.name,
        icon: bluePinIcon,
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 12px; min-width: 250px; max-width: 350px;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
              <h3 style="margin: 0; font-weight: bold; font-size: 16px; flex: 1;">${
                candidate.name || "Unknown"
              }</h3>
              ${
                candidate.currentOpeningHours?.openNow !== undefined
                  ? `
                <span style="padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; ${
                  candidate.currentOpeningHours.openNow
                    ? "background: #dcfce7; color: #15803d;"
                    : "background: #fee2e2; color: #991b1b;"
                }">
                  ${candidate.currentOpeningHours.openNow ? "Open" : "Closed"}
                </span>
              `
                  : ""
              }
            </div>
            
            <p style="margin: 0 0 8px 0; color: #666; font-size: 13px;">${
              candidate.address || "No address"
            }</p>
            
            ${
              candidate.primaryTypeDisplayName
                ? `
              <p style="margin: 0 0 8px 0; color: #666; font-size: 12px;">📍 ${candidate.primaryTypeDisplayName}</p>
            `
                : ""
            }
            
            ${
              candidate.rating
                ? `
              <div style="margin: 0 0 8px 0; font-size: 13px;">
                ⭐ ${candidate.rating.toFixed(1)}${
                    candidate.userRatingsTotal
                      ? ` (${candidate.userRatingsTotal} reviews)`
                      : ""
                  }
                ${candidate.priceLevel ? ` • ${candidate.priceLevel}` : ""}
              </div>
            `
                : ""
            }
            
            ${
              candidate.nationalPhoneNumber
                ? `
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #666;">📞 ${candidate.nationalPhoneNumber}</p>
            `
                : ""
            }
            
            ${
              candidate.websiteUri
                ? `
              <a href="${candidate.websiteUri}" target="_blank" rel="noopener noreferrer" 
                 style="display: inline-block; margin: 0 0 6px 0; font-size: 12px; color: #2563eb; text-decoration: none;">
                🌐 Visit Website
              </a><br>
            `
                : ""
            }
            
            ${
              candidate.googleMapsUri
                ? `
              <a href="${candidate.googleMapsUri}" target="_blank" rel="noopener noreferrer" 
                 style="display: inline-block; margin: 0 0 8px 0; font-size: 12px; color: #2563eb; text-decoration: none;">
                📍 View on Google Maps
              </a>
            `
                : ""
            }
            
            ${
              candidate.editorialSummary
                ? `
              <p style="margin: 8px 0 0 0; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #666; line-height: 1.4;">
                ${candidate.editorialSummary}
              </p>
            `
                : ""
            }
          </div>
        `,
      });

      marker.addListener("click", () => {
        // Close all other info windows
        infoWindowsRef.current.forEach((iw) => iw.close());

        // Open this info window
        infoWindow.open(map, marker);

        // Notify parent of selection
        if (onCandidateSelect) {
          onCandidateSelect(candidate);
        }
      });

      markersRef.current.push(marker);
      infoWindowsRef.current.push(infoWindow);
    });

    // Fit map to show all markers
    if (markersRef.current.length > 0) {
      console.log(`Fitting map to show ${markersRef.current.length} markers`);
      const bounds = new window.google.maps.LatLngBounds();
      markersRef.current.forEach((marker) => {
        const pos = marker.getPosition();
        if (pos) {
          bounds.extend(pos);
        }
      });
      // Also include center
      bounds.extend(center);
      map.fitBounds(bounds);

      // Trigger resize to ensure map updates
      setTimeout(() => {
        if (window.google?.maps && map) {
          window.google.maps.event.trigger(map, "resize");
        }
      }, 100);
    } else {
      console.warn("No markers to display");
    }
  }, [map, candidates, selectedCandidateId, onCandidateSelect, center]);

  // Track map center changes when user drags/zooms
  useEffect(() => {
    if (!map || !window.google?.maps || !onSearchHere) return;

    // Helper function to calculate distance between two coordinates in meters
    const calculateDistance = (
      lat1: number,
      lng1: number,
      lat2: number,
      lng2: number
    ): number => {
      const R = 6371000; // Earth's radius in meters
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLng = ((lng2 - lng1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    // Check if current map center differs from search center
    const checkCenter = () => {
      const currentCenter = map.getCenter();
      if (currentCenter) {
        const currentLat = currentCenter.lat();
        const currentLng = currentCenter.lng();

        // Check if center has moved significantly (more than ~100 meters)
        const distance = calculateDistance(
          currentLat,
          currentLng,
          center.lat,
          center.lng
        );

        if (distance > 100) {
          setMapCenter({ lat: currentLat, lng: currentLng });
          setShowSearchButton(true);
        } else {
          setShowSearchButton(false);
        }
      }
    };

    // Listen to dragend and idle events
    const dragendListener = map.addListener("dragend", checkCenter);
    const idleListener = map.addListener("idle", checkCenter);

    return () => {
      if (window.google?.maps) {
        window.google.maps.event.removeListener(dragendListener);
        window.google.maps.event.removeListener(idleListener);
      }
    };
  }, [map, center, onSearchHere]);

  // Hide search button when center prop changes (new search performed)
  useEffect(() => {
    setShowSearchButton(false);
  }, [center.lat, center.lng]);

  return (
    <div className="relative w-full h-full" style={{ minHeight: "500px" }}>
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/10 rounded-lg border border-destructive/20 p-4 z-20">
          <p className="text-destructive font-semibold mb-2">⚠️ Map Error</p>
          <p className="text-destructive text-sm text-center mb-3">{error}</p>
          <div className="bg-background p-3 rounded border text-xs space-y-2">
            <p className="font-semibold">To fix this:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>
                Create/edit <code className="bg-muted px-1">.env.local</code>{" "}
                file
              </li>
              <li>Add your Google Maps API key</li>
              <li>
                Restart the dev server (
                <code className="bg-muted px-1">pnpm dev</code>)
              </li>
            </ol>
          </div>
        </div>
      )}

      {isLoading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30 rounded-lg border z-10">
          <div className="text-center">
            <p className="text-muted-foreground mb-2">Loading map...</p>
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        </div>
      )}

      {/* Search Here button */}
      {showSearchButton && mapCenter && onSearchHere && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
          <Button
            onClick={() => {
              if (mapCenter && onSearchHere) {
                onSearchHere(mapCenter);
              }
            }}
            className="shadow-lg"
            size="sm"
          >
            🔍 Search Here
          </Button>
        </div>
      )}

      <div
        ref={mapRef}
        className="w-full h-full rounded-lg border border-border overflow-hidden bg-background"
        style={{ minHeight: "500px", height: "100%" }}
      />
    </div>
  );
}
