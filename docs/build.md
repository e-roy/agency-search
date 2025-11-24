Instructions for building a single-page keyword search with map:

## Instructions: Single-Page Keyword Search with Map

### Overview

Build a Next.js app with a search form (city, radius, keyword) and a map showing results from Google Places API.

---

### Step 1: Project Setup & Dependencies

1. Install dependencies:

```bash
pnpm add next@16.0.3 react@19.2.0 react-dom@19.2.0
pnpm add @radix-ui/react-label @radix-ui/react-slot
pnpm add class-variance-authority clsx tailwind-merge
pnpm add sonner
pnpm add -D @types/node @types/react @types/react-dom typescript
pnpm add -D @types/google.maps tailwindcss@^4 @tailwindcss/postcss
pnpm add -D eslint eslint-config-next
```

2. Initialize Next.js (if not already done):

```bash
npx next@latest init
```

---

### Step 2: Environment Variables

Create `.env.local`:

```env
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

Note: You can use the same key for both if it has both APIs enabled.

---

### Step 3: File Structure

Create this structure:

```
app/
  page.tsx                    # Main page with search form + map
  layout.tsx                  # Root layout
  globals.css                 # Global styles
  api/
    search/
      route.ts                # API route for Google Places search
lib/
  discovery/
    google.ts                 # Google Places API client
  maps-loader.ts              # Google Maps JS loader
  utils.ts                    # cn() utility
components/
  ui/
    button.tsx                # Button component
    input.tsx                 # Input component
    label.tsx                 # Label component
    card.tsx                  # Card component
    table.tsx                 # Table components (optional, for results list)
    badge.tsx                 # Badge component (optional)
  SearchForm.tsx              # Search form component
  MapPane.tsx                 # Map display component
  ResultsList.tsx             # Results list component (optional)
```

---

### Step 4: Core Files

#### 4.1 `lib/utils.ts`

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

#### 4.2 `lib/maps-loader.ts`

Copy the entire file from the current codebase (lines 1-170). This handles loading Google Maps JavaScript API dynamically.

#### 4.3 `lib/discovery/google.ts`

Copy the entire file from the current codebase. This contains:

- `geocodeCity()` - Converts city name to coordinates
- `searchPlaces()` - Searches Google Places API
- `search()` - Main search function
- Type definitions for `Candidate`, `SearchParams`, `GeocodeResult`

#### 4.4 `app/api/search/route.ts`

Create an API route handler:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { search } from "@/lib/discovery/google";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { city, radiusKm, query } = body;

    if (!city || !radiusKm) {
      return NextResponse.json(
        { error: "City and radiusKm are required" },
        { status: 400 }
      );
    }

    const result = await search({
      city,
      radiusKm: Number(radiusKm),
      query: query || undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to search. Please check your API key and ensure the Geocoding API and Places API (New) are enabled.",
      },
      { status: 500 }
    );
  }
}
```

---

### Step 5: UI Components

#### 5.1 `components/ui/button.tsx`

Copy from the codebase (shadcn/ui button component).

#### 5.2 `components/ui/input.tsx`

Copy from the codebase (shadcn/ui input component).

#### 5.3 `components/ui/label.tsx`

```typescript
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className
    )}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
```

#### 5.4 `components/ui/card.tsx`

Copy from the codebase (shadcn/ui card component).

---

### Step 6: Main Components

#### 6.1 `components/SearchForm.tsx`

Create a form component with:

- City input (required)
- Radius input (required, number, 1-500 km)
- Query input (optional, keyword search)
- Submit button
- Reset button

Use the form structure from `DiscoverView.tsx` (lines 322-372) as reference, but simplify to just the form without the tRPC logic.

#### 6.2 `components/MapPane.tsx`

Copy the entire `MapPane.tsx` component from the codebase (lines 1-319). This handles:

- Loading Google Maps
- Displaying center marker
- Displaying radius circle
- Displaying candidate markers
- Info windows on marker click
- Selection highlighting

#### 6.3 `components/ResultsList.tsx` (Optional)

Create a simplified results list component that displays candidates in a table or list format. You can base it on `ResultsPanel.tsx` but remove the import/selection logic.

---

### Step 7: Main Page

#### 7.1 `app/page.tsx`

Create the main page:

```typescript
"use client";

import { useState } from "react";
import { SearchForm } from "@/components/SearchForm";
import { MapPane } from "@/components/MapPane";
import { ResultsList } from "@/components/ResultsList"; // Optional
import type { Candidate } from "@/lib/discovery/google";
import { toast } from "sonner";

export default function HomePage() {
  const [city, setCity] = useState("");
  const [radiusKm, setRadiusKm] = useState("30");
  const [query, setQuery] = useState("flight school");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    center: { lat: number; lng: number };
    candidates: Candidate[];
  } | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<
    string | undefined
  >(undefined);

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
      setData(result);
      toast.success(`Found ${result.candidates.length} result(s)`);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCandidateSelect = (candidate: Candidate) => {
    const candidateId =
      candidate.placeId || `${candidate.lat},${candidate.lng}`;
    setSelectedCandidateId(candidateId);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Flight School Search</h1>

      <SearchForm
        city={city}
        radiusKm={radiusKm}
        query={query}
        onCityChange={setCity}
        onRadiusChange={setRadiusKm}
        onQueryChange={setQuery}
        onSubmit={handleSearch}
        isLoading={isLoading}
      />

      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-lg">
          {error}
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[600px]">
          <MapPane
            center={data.center}
            radiusKm={Number(radiusKm) || 30}
            candidates={data.candidates}
            selectedCandidateId={selectedCandidateId}
            onCandidateSelect={handleCandidateSelect}
          />
          {/* Optional: Add ResultsList component here */}
        </div>
      )}
    </div>
  );
}
```

---

### Step 8: Styling Setup

#### 8.1 `tailwind.config.ts`

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;
```

#### 8.2 `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --destructive: 0 62.8% 30.6%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
  }
}

body {
  color: hsl(var(--foreground));
  background: hsl(var(--background));
}
```

#### 8.3 `app/layout.tsx`

```typescript
import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Flight School Search",
  description: "Search for flight schools by location and keyword",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
```

---

### Step 9: Google Cloud Console Setup

1. Create a Google Cloud project
2. Enable APIs:
   - Geocoding API
   - Places API (New)
   - Maps JavaScript API
3. Create an API key
4. Restrict the key (optional but recommended):
   - Application restrictions: HTTP referrers (for Maps JS API)
   - API restrictions: Limit to the APIs above

---

### Step 10: Testing

1. Start the dev server: `pnpm dev`
2. Open `http://localhost:3000`
3. Test search:
   - Enter a city (e.g., "Austin, TX")
   - Set radius (e.g., 30 km)
   - Enter a keyword (e.g., "flight school")
   - Click Search
4. Verify:
   - Map loads with center marker
   - Radius circle displays
   - Candidate markers appear
   - Clicking markers shows info windows
   - Results display correctly

---

### Key Points

- All Google API calls go through the backend API route (`/api/search`)
- The frontend uses the Google Maps JavaScript API for map rendering
- The keyword search uses Google Places API (New) `searchText` endpoint
- The map component handles loading, markers, circles, and info windows
- Error handling includes user-friendly messages and loading states

This creates a single-page app that matches the discover page functionality.
