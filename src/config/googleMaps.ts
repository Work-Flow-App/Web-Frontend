/**
 * Map Configuration
 *
 * Supports multiple map providers:
 * - OpenStreetMap with Leaflet (FREE - No API key required)
 * - Google Maps (Requires API key from https://console.cloud.google.com/)
 */

// Map Provider Selection
export type MapProvider = 'leaflet' | 'google';

// Must be defined outside the config object so the reference is stable across renders.
// 'marker' provides AdvancedMarkerElement (google.maps.Marker is deprecated).
export const GOOGLE_MAPS_LIBRARIES: ('places' | 'marker')[] = ['places', 'marker'];

// Advanced markers only render on a map with a Map ID. This is "workfloow-web" (Google
// Cloud project Workfloow > Google Maps Platform > Map Management), used by dev and prod;
// it must live in the same project as the API key. VITE_GOOGLE_MAPS_MAP_ID overrides it.
export const GOOGLE_MAPS_MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'c661f4df62610948fd2aecb7';

// Google Maps Configuration (Optional - only if using Google Maps)
export const GOOGLE_MAPS_CONFIG = {
  apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  libraries: GOOGLE_MAPS_LIBRARIES,

  // Default map configuration
  defaultCenter: {
    lat: 51.5074, // London, UK
    lng: -0.1278,
  },
  defaultZoom: 6,

  // Map styling options
  mapOptions: {
    mapId: GOOGLE_MAPS_MAP_ID,
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: true,
    mapTypeControl: true,
    fullscreenControl: true,
  },
};

// Leaflet/OpenStreetMap Configuration (FREE)

// Nominatim API for geocoding (FREE - OpenStreetMap's geocoding service)

// TomTom Traffic Configuration (Optional - for traffic layer)

// Validate TomTom API key

// Validate API key (for Google Maps)
export const isGoogleMapsConfigured = (): boolean => {
  return !!GOOGLE_MAPS_CONFIG.apiKey && GOOGLE_MAPS_CONFIG.apiKey !== 'your_google_maps_api_key_here';
};

// Predefined location suggestions for United Kingdom
