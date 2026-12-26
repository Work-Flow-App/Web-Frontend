import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useJsApiLoader } from '@react-google-maps/api';
import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';
import { geocodeAddress } from '../../../../../utils/googleGeocoding';
import { JobSiteMap } from '../../../../jobs/components/JobOverview/JobSiteMap';

/** The company has no saved point, only words, so Google looks them up. Once per address: every look-up costs. */
export const CompanyMap: React.FC<{ address: string }> = ({ address }) => {
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey, libraries: GOOGLE_MAPS_CONFIG.libraries });
  const { data } = useQuery({
    queryKey: ['map-point', address],
    queryFn: async () => (await geocodeAddress(address))?.location ?? null,
    enabled: isLoaded && address !== '',
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
  return data ? <JobSiteMap position={data} address={address} /> : null;
};
