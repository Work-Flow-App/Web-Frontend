import type { AddressRequest, AddressResponse } from '../../../../services/api';

/** The names the shared map field uses in a form */
export interface PlaceValues {
  placeStreet: string;
  placeCity: string;
  placeState: string;
  placePostalCode: string;
  placeCountry: string;
  placeLatitude: number | null;
  placeLongitude: number | null;
}

export const placeValues = (address?: AddressResponse): PlaceValues => ({
  placeStreet: address?.street ?? '',
  placeCity: address?.city ?? '',
  placeState: address?.state ?? '',
  placePostalCode: address?.postalCode ?? '',
  placeCountry: address?.country ?? '',
  placeLatitude: address?.latitude ?? null,
  placeLongitude: address?.longitude ?? null,
});

/** The address for the API, or nothing when no place was chosen. */
export const placeAddress = (values: PlaceValues): AddressRequest | undefined => {
  if (!values.placeStreet && !values.placeCity && values.placeLatitude == null) return undefined;
  return {
    street: values.placeStreet || undefined,
    city: values.placeCity || undefined,
    state: values.placeState || undefined,
    postalCode: values.placePostalCode || undefined,
    country: values.placeCountry || undefined,
    latitude: values.placeLatitude ?? undefined,
    longitude: values.placeLongitude ?? undefined,
  };
};
