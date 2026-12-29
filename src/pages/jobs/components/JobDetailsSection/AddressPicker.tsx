import React, { useEffect, useState } from 'react';
import { GOOGLE_MAPS_CONFIG } from '../../../../config/googleMaps';
import type { Location, PlaceDetails } from '../../../../components/UI/GoogleMap/GoogleMap.types';
import { geocodeAddress } from '../../../../utils/googleGeocoding';
import { QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import * as S from './JobDetailsSection.styles';

interface AddressPickerProps {
  startText?: string;
  startPosition?: Location;
  saving?: boolean;
  /** `isManualAddressOnly` means Google couldn't place it, so its location must not be saved */
  onPick: (place: PlaceDetails) => void;
  onCancel: () => void;
}

/** Search for an address, or point at it on the map */
export const AddressPicker: React.FC<AddressPickerProps> = ({ startText, startPosition, saving, onPick, onCancel }) => {
  const [marker, setMarker] = useState<PlaceDetails | null>(
    startPosition ? { address: startText ?? '', location: startPosition } : null
  );

  useEffect(() => {
    if (startPosition || !startText) return;
    let open = true;
    geocodeAddress(startText)
      .then((found) => open && found && setMarker({ address: startText, location: found.location }))
      // The search box still works without a starting point
      .catch(() => undefined);
    return () => {
      open = false;
    };
    // Only where the map starts; picking a place moves it from there
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    // Enter picks a place from the list; it must not also send the form around it
    <S.MapEdit onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT' && e.preventDefault()}>
      <S.StyledGoogleMap
        height="16rem"
        center={marker?.location ?? GOOGLE_MAPS_CONFIG.defaultCenter}
        zoom={marker ? 15 : GOOGLE_MAPS_CONFIG.defaultZoom}
        markers={marker ? [marker] : []}
        selectedLocation={marker}
        onLocationSelect={(place) => {
          setMarker(place.isManualAddressOnly ? null : place);
          onPick(place);
        }}
        confirmBeforeSelect
        showSearchBox
        autoFocusSearch
        searchInitialValue={startText || undefined}
      />
      <QuietButton disabled={saving} onClick={onCancel}>
        {saving ? 'Saving' : 'Cancel'}
      </QuietButton>
    </S.MapEdit>
  );
};
