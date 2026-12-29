import React, { useState } from 'react';
import { AddressReviewDialog, PlacesAutocomplete, type PlaceDetails } from '../../../../components/UI/GoogleMap';
import { placeToAddress, type JobAddress } from './newJob';
import { Finder } from './NewJob.styles';

/** Type an address, pick it, and check it once: Google often leaves out a flat number or postcode. */
export const AddressPicker: React.FC<{ value?: string; autoFocus?: boolean; onPick: (address: JobAddress) => void }> = ({ value, autoFocus, onPick }) => {
  const [checking, setChecking] = useState<PlaceDetails | null>(null);
  return (
    <Finder>
      <PlacesAutocomplete placeholder="Start typing the address" defaultValue={value} autoFocus={autoFocus} onPlaceSelect={setChecking} />
      <AddressReviewDialog
        open={checking !== null}
        initialValue={checking}
        onCancel={() => setChecking(null)}
        onConfirm={(place) => {
          setChecking(null);
          onPick(placeToAddress(place));
        }}
      />
    </Finder>
  );
};
