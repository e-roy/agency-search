/**
 * Google Maps JavaScript API Loader
 * Dynamically loads the Google Maps JavaScript API
 */

declare global {
  interface Window {
    google: typeof google;
    initGoogleMaps: () => void;
  }
}

let loadPromise: Promise<void> | null = null;
let isLoaded = false;
const callbacks: Array<() => void> = [];

export function loadGoogleMaps(): Promise<void> {
  if (isLoaded && window.google?.maps) {
    return Promise.resolve();
  }

  if (loadPromise) {
    return loadPromise;
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey || apiKey === "your_google_api_key_here") {
    return Promise.reject(
      new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not configured. Please add your Google Maps API key to .env.local and restart the server.")
    );
  }

  loadPromise = new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.google?.maps) {
      isLoaded = true;
      resolve();
      return;
    }

    // Set up callback
    window.initGoogleMaps = () => {
      isLoaded = true;
      callbacks.forEach((cb) => cb());
      callbacks.length = 0;
      resolve();
    };

    // Create script element
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initGoogleMaps&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      reject(new Error("Failed to load Google Maps JavaScript API"));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}

export function onGoogleMapsLoaded(callback: () => void): void {
  if (isLoaded && window.google?.maps) {
    callback();
  } else {
    callbacks.push(callback);
    if (!loadPromise) {
      loadGoogleMaps();
    }
  }
}

