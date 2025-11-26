"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SearchFormProps {
  city: string;
  radiusKm: string;
  query: string;
  onCityChange: (value: string) => void;
  onRadiusChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  accumulateResults: boolean;
  onAccumulateChange: (value: boolean) => void;
}

export function SearchForm({
  city,
  radiusKm,
  query,
  onCityChange,
  onRadiusChange,
  onQueryChange,
  onSubmit,
  isLoading,
  accumulateResults,
  onAccumulateChange,
}: SearchFormProps) {
  return (
    <Card className="h-fit">
      <CardContent className="p-3">
        <form onSubmit={onSubmit} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="city" className="text-xs">
                City *
              </Label>
              <Input
                id="city"
                type="text"
                placeholder="Austin, TX"
                value={city}
                onChange={(e) => onCityChange(e.target.value)}
                required
                disabled={isLoading}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="radius" className="text-xs">
                Radius (km) *
              </Label>
              <Input
                id="radius"
                type="number"
                min="1"
                max="500"
                placeholder="30"
                value={radiusKm}
                onChange={(e) => onRadiusChange(e.target.value)}
                required
                disabled={isLoading}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-2 items-end">
            <div className="space-y-1">
              <Label htmlFor="query" className="text-xs">
                Keyword
              </Label>
              <Input
                id="query"
                type="text"
                placeholder="digital marketing"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                disabled={isLoading}
                className="h-8 text-xs"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="h-8 w-8 p-0"
              title="Search"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onCityChange("");
                onRadiusChange("30");
                onQueryChange("digital marketing");
              }}
              disabled={isLoading}
              className="h-8 w-8 p-0"
              title="Reset"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                <path d="M3 21v-5h5" />
              </svg>
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="accumulate"
              checked={accumulateResults}
              onChange={(e) => onAccumulateChange(e.target.checked)}
              disabled={isLoading}
            />
            <Label htmlFor="accumulate" className="text-xs cursor-pointer">
              Accumulate results
            </Label>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
