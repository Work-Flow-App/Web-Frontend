import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';

/** Options for a map with our own panel on top. Call it only once Google Maps has loaded. */
export const getPanelMapOptions = (isPhone: boolean): google.maps.MapOptions => ({
  ...GOOGLE_MAPS_CONFIG.mapOptions,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  clickableIcons: false,
  gestureHandling: 'greedy',
  cameraControl: false,
  zoomControl: !isPhone,
  // Halfway up, so the buttons in the corner never cover it
  zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_CENTER },
  isFractionalZoomEnabled: true,
});
