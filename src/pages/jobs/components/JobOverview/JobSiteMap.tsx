import React from 'react';
import { GoogleMap, useJsApiLoader } from '@react-google-maps/api';
import { AdvancedMarker } from '../../../../components/UI/GoogleMap/AdvancedMarker';
import { MAP_CONTAINER_STYLE } from '../../../../components/UI/GoogleMap/GoogleMapConst';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import { floowColors } from '../../../../theme/colors';

const OPTIONS: google.maps.MapOptions = {
  mapId: GOOGLE_MAPS_CONFIG.mapOptions.mapId,
  disableDefaultUI: true,
  gestureHandling: 'none',
  clickableIcons: false,
  keyboardShortcuts: false,
};
const PIN = { color: floowColors.brand.ink, scale: 1.9 };

/** A still picture of where the job is. It can't be dragged; the button around it opens the details. */
export const JobSiteMap: React.FC<{ position: google.maps.LatLngLiteral; address: string }> = ({ position, address }) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });
  if (!isLoaded) return null;
  return (
    <GoogleMap mapContainerStyle={MAP_CONTAINER_STYLE} center={position} zoom={15} options={OPTIONS}>
      <AdvancedMarker position={position} pin={PIN} title={address} />
    </GoogleMap>
  );
};
