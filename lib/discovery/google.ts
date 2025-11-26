/**
 * Google Places API Client
 * Handles geocoding and place search functionality
 */

export interface GeocodeResult {
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface Candidate {
  placeId?: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  userRatingsTotal?: number;
  types?: string[];
  
  // Contact & Web
  websiteUri?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  googleMapsUri?: string;
  
  // Business Info
  businessStatus?: string;
  priceLevel?: string;
  primaryType?: string;
  primaryTypeDisplayName?: string;
  editorialSummary?: string;
  
  // Hours & Status
  currentOpeningHours?: {
    openNow?: boolean;
    weekdayDescriptions?: string[];
  };
  
  // Reviews
  reviews?: Array<{
    rating: number;
    text: string;
    authorName: string;
    relativeTime: string;
  }>;
  
  // Photos
  photos?: Array<{
    name: string;
    widthPx: number;
    heightPx: number;
  }>;
}

export interface SearchParams {
  city?: string;
  lat?: number;
  lng?: number;
  radiusKm: number;
  query?: string;
  maxResultCount?: number;
}

export interface SearchResult {
  center: { lat: number; lng: number };
  candidates: Candidate[];
}

/**
 * Geocode a city name to coordinates
 */
export async function geocodeCity(
  city: string,
  apiKey: string
): Promise<GeocodeResult> {
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", city);
  url.searchParams.set("key", apiKey);

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Geocoding failed: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.status === "ZERO_RESULTS") {
    throw new Error(`No results found for city: ${city}`);
  }

  if (data.status !== "OK") {
    throw new Error(`Geocoding error: ${data.status} - ${data.error_message || "Unknown error"}`);
  }

  const result = data.results[0];
  const location = result.geometry.location;

  return {
    lat: location.lat,
    lng: location.lng,
    formattedAddress: result.formatted_address,
  };
}

/**
 * Search for places using Google Places API (New)
 */
export async function searchPlaces(
  params: {
    location: { lat: number; lng: number };
    radiusMeters: number;
    query?: string;
    maxResultCount?: number;
  },
  apiKey: string
): Promise<Candidate[]> {
  const url = new URL(
    "https://places.googleapis.com/v1/places:searchText"
  );

  const requestBody: {
    textQuery?: string;
    locationBias?: {
      circle: {
        center: { latitude: number; longitude: number };
        radius: number;
      };
    };
    maxResultCount?: number;
  } = {
    locationBias: {
      circle: {
        center: {
          latitude: params.location.lat,
          longitude: params.location.lng,
        },
        radius: params.radiusMeters,
      },
    },
    maxResultCount: params.maxResultCount || 20,
  };

  if (params.query) {
    requestBody.textQuery = params.query;
  }

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.types,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,places.googleMapsUri,places.businessStatus,places.priceLevel,places.primaryType,places.primaryTypeDisplayName,places.editorialSummary,places.currentOpeningHours,places.reviews,places.photos",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Places API error: ${response.statusText} - ${errorData.error?.message || "Unknown error"}`
    );
  }

  const data = await response.json();

  if (!data.places || data.places.length === 0) {
    return [];
  }

  return data.places.map((place: any) => ({
    placeId: place.id,
    name: place.displayName?.text || "Unknown",
    address: place.formattedAddress || "",
    lat: place.location?.latitude || 0,
    lng: place.location?.longitude || 0,
    rating: place.rating,
    userRatingsTotal: place.userRatingCount,
    types: place.types,
    
    // Contact & Web
    websiteUri: place.websiteUri,
    nationalPhoneNumber: place.nationalPhoneNumber,
    internationalPhoneNumber: place.internationalPhoneNumber,
    googleMapsUri: place.googleMapsUri,
    
    // Business Info
    businessStatus: place.businessStatus,
    priceLevel: place.priceLevel,
    primaryType: place.primaryType,
    primaryTypeDisplayName: place.primaryTypeDisplayName?.text,
    editorialSummary: place.editorialSummary?.text,
    
    // Hours & Status
    currentOpeningHours: place.currentOpeningHours ? {
      openNow: place.currentOpeningHours.openNow,
      weekdayDescriptions: place.currentOpeningHours.weekdayDescriptions,
    } : undefined,
    
    // Reviews (top 3)
    reviews: place.reviews?.slice(0, 3).map((review: any) => ({
      rating: review.rating,
      text: review.text?.text || review.originalText?.text || "",
      authorName: review.authorAttribution?.displayName || "Anonymous",
      relativeTime: review.relativePublishTimeDescription || "",
    })),
    
    // Photos (top 5)
    photos: place.photos?.slice(0, 5).map((photo: any) => ({
      name: photo.name,
      widthPx: photo.widthPx,
      heightPx: photo.heightPx,
    })),
  }));
}

/**
 * Main search function that combines geocoding and place search
 */
export async function search(
  params: SearchParams
): Promise<SearchResult> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_PLACES_API_KEY is not set");
  }

  let geocodeResult: GeocodeResult;

  // If coordinates provided, use them directly; otherwise geocode city
  if (params.lat !== undefined && params.lng !== undefined) {
    geocodeResult = {
      lat: params.lat,
      lng: params.lng,
      formattedAddress: "", // Can be filled via reverse geocoding if needed
    };
  } else if (params.city) {
    geocodeResult = await geocodeCity(params.city, apiKey);
  } else {
    throw new Error("Either city or lat/lng must be provided");
  }

  // Search for places
  const radiusMeters = params.radiusKm * 1000;
  const candidates = await searchPlaces(
    {
      location: { lat: geocodeResult.lat, lng: geocodeResult.lng },
      radiusMeters,
      query: params.query,
      maxResultCount: params.maxResultCount,
    },
    apiKey
  );

  return {
    center: {
      lat: geocodeResult.lat,
      lng: geocodeResult.lng,
    },
    candidates,
  };
}

