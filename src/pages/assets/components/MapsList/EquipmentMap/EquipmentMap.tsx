import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { GoogleMap as GoogleMapComponent, useJsApiLoader } from '@react-google-maps/api';
import { Alert, Button, CircularProgress, Typography, useMediaQuery, useTheme } from '@mui/material';
import WrongLocationOutlinedIcon from '@mui/icons-material/WrongLocationOutlined';
import { GOOGLE_MAPS_CONFIG } from '../../../../../config/googleMaps';
import { MAP_CONTAINER_STYLE } from '../../../../../components/UI/GoogleMap/GoogleMapConst';
import { queries } from '../../../../../services/queries';
import { geocodeAddress } from '../../../../../utils/mapDataHelpers';
import { splitFarAwayPins } from '../../../../../utils/mapFraming';
import {
  PLACE_LABELS,
  groupByPlace,
  locateEquipment,
  matchesEquipment,
  type EquipmentFilter,
  type EquipmentItem,
  type EquipmentPlace,
  type EquipmentPlaceType,
} from '../../../../../utils/equipmentMap';
import { HtmlMarker } from '../DispatchRadar/HtmlMarker';
import { directionsUrl } from '../JobsMap/jobsMapData';
import * as S from '../JobsMap/JobsMap.styles';
import { MapSearchField } from '../shared/MapSearchField';
import { getPanelMapOptions } from '../shared/panelMapOptions';
import { revealPin } from '../shared/revealPin';
import { PANEL_PADDING, useFrameMap } from '../shared/useFrameMap';
import { PLACE_COLORS, buildEquipmentPin } from './equipmentPin';

const PLACE_TYPES = Object.keys(PLACE_LABELS) as EquipmentPlaceType[];
const FILTERS: { value: EquipmentFilter; label: string; dot?: string }[] = [
  { value: 'ALL', label: 'All' },
  ...PLACE_TYPES.map((type) => ({ value: type, label: PLACE_LABELS[type], dot: PLACE_COLORS[type] })),
];

const placeTitle = (place: EquipmentPlace): string =>
  place.items.length === 1 ? place.items[0].name : PLACE_LABELS[place.placeType];

/** Where every piece of equipment is, from its last recorded move. */
export const EquipmentMap: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('md'));
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_CONFIG.apiKey,
    libraries: GOOGLE_MAPS_CONFIG.libraries,
  });
  const assetsQuery = useQuery(queries.activeAssets());

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [items, setItems] = useState<EquipmentItem[] | null>(null);
  const [filter, setFilter] = useState<EquipmentFilter>('ALL');
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [missingOpen, setMissingOpen] = useState(false);
  const [viewingFar, setViewingFar] = useState(false);

  // Looking up an address needs Google Maps, so wait for both
  useEffect(() => {
    if (!assetsQuery.data || !isLoaded) return;
    let cancelled = false;
    void locateEquipment(assetsQuery.data, geocodeAddress).then((located) => {
      if (!cancelled) setItems(located);
    });
    return () => {
      cancelled = true;
    };
  }, [assetsQuery.data, isLoaded]);

  const onMap = useMemo(() => (items ?? []).filter((item) => item.location), [items]);
  const missing = useMemo(() => (items ?? []).filter((item) => !item.location), [items]);
  const places = useMemo(
    () => groupByPlace(onMap.filter((item) => matchesEquipment(item, filter, query))),
    [onMap, filter, query]
  );
  const selected = places.find((place) => place.key === selectedKey) ?? null;

  const framing = useMemo(() => splitFarAwayPins(places.map((place) => place.location)), [places]);
  const showFar = viewingFar && framing.far.length > 0;
  useFrameMap(map, showFar ? framing.far : framing.near, isPhone ? PANEL_PADDING.phone : PANEL_PADDING.desktop);

  const pins = useMemo(
    () =>
      places.map((place) => ({
        place,
        element: buildEquipmentPin({
          placeType: place.placeType,
          count: place.items.length,
          label: placeTitle(place),
          selected: place.key === selectedKey,
          dim: Boolean(selected) && place.key !== selectedKey,
        }),
      })),
    [places, selected, selectedKey]
  );

  if (loadError) return <Alert severity="error">Google Maps could not load. Check the map key and try again.</Alert>;
  if (assetsQuery.isError) {
    return (
      <Alert severity="error" action={<Button onClick={() => void assetsQuery.refetch()}>Try again</Button>}>
        Your equipment couldn&apos;t be loaded.
      </Alert>
    );
  }
  if (!isLoaded || !items) {
    return (
      <S.Root sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress aria-label="Loading your equipment" />
      </S.Root>
    );
  }

  const openAsset = (id: number) => navigate(`/company/assets/${id}/history`);
  const card = selected && (
    <S.Card>
      <S.StatusTag tint={PLACE_COLORS[selected.placeType]}>
        {PLACE_LABELS[selected.placeType]} · {selected.items.length} {selected.items.length === 1 ? 'item' : 'items'}
      </S.StatusTag>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {selected.address || 'No address text'}
      </Typography>
      <S.MissingList>
        {selected.items.map((item) => (
          <EquipmentRow key={item.id} item={item} onOpen={openAsset} />
        ))}
      </S.MissingList>
      <S.Actions>
        <S.ActionButton
          type="button"
          kind="ghost"
          onClick={() => window.open(directionsUrl(selected.location), '_blank', 'noopener,noreferrer')}
        >
          Directions
        </S.ActionButton>
      </S.Actions>
    </S.Card>
  );

  return (
    <S.Root>
      <S.MapArea>
        <GoogleMapComponent
          mapContainerStyle={MAP_CONTAINER_STYLE}
          center={GOOGLE_MAPS_CONFIG.defaultCenter}
          zoom={12}
          options={getPanelMapOptions(isPhone)}
          onLoad={setMap}
          onUnmount={() => setMap(null)}
          onClick={() => setSelectedKey(null)}
        >
          {pins.map(({ place, element }) => (
            <HtmlMarker
              key={place.key}
              position={place.location}
              content={element}
              title={placeTitle(place)}
              zIndex={place.key === selectedKey ? 10 : 2}
              onClick={() => {
                setSelectedKey(place.key === selectedKey ? null : place.key);
                if (place.key !== selectedKey) revealPin(map, place.location, isPhone);
              }}
            />
          ))}
        </GoogleMapComponent>

        <S.TopBar>
          <S.SearchCard>
            <MapSearchField
              value={query}
              placeholder={isPhone ? 'Search equipment' : 'Search equipment, tag or street'}
              label="Search equipment"
              onChange={(value) => {
                setQuery(value);
                setMissingOpen(false);
              }}
            />
            <S.StatusGrid role="group" aria-label="Filter equipment by place">
              {FILTERS.map((f) => (
                <S.StatusButton
                  key={f.value}
                  type="button"
                  active={filter === f.value}
                  aria-pressed={filter === f.value}
                  onClick={() => {
                    setFilter(f.value);
                    setSelectedKey(null);
                    setMissingOpen(false);
                  }}
                >
                  <span className="count">{onMap.filter((item) => matchesEquipment(item, f.value, '')).length}</span>
                  <span className="label">
                    {f.dot && <S.Dot dot={f.dot} />}
                    {f.label}
                  </span>
                </S.StatusButton>
              ))}
            </S.StatusGrid>
            {missing.length > 0 && (
              <S.TodoRow sx={{ gridTemplateColumns: '1fr' }}>
                <S.TodoButton
                  type="button"
                  active={missingOpen}
                  aria-expanded={missingOpen}
                  onClick={() => setMissingOpen((open) => !open)}
                >
                  <WrongLocationOutlinedIcon />
                  Not on map <span className="count">{missing.length}</span>
                </S.TodoButton>
              </S.TodoRow>
            )}
            {missingOpen && missing.length > 0 && (
              <S.MissingList>
                <S.MissingHint>These have no address, or one Google can’t find.</S.MissingHint>
                {missing.map((item) => (
                  <EquipmentRow key={item.id} item={item} onOpen={openAsset} />
                ))}
              </S.MissingList>
            )}
          </S.SearchCard>
        </S.TopBar>

        {framing.far.length > 0 && !(isPhone && missingOpen) && (
          <S.BottomRight>
            <S.Floating type="button" onClick={() => setViewingFar((far) => !far)}>
              {showFar
                ? isPhone ? 'Back' : 'Back to your area'
                : `${framing.far.length} ${framing.far.length === 1 ? 'place is' : 'places are'} far away · View`}
            </S.Floating>
          </S.BottomRight>
        )}

        {places.length === 0 && (
          <S.Card sx={{ left: '50%', bottom: 'auto', top: '55%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
            <Typography fontWeight={700}>{onMap.length === 0 ? 'No equipment on the map yet' : 'No equipment matches'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {onMap.length === 0
                ? 'Add a warehouse address to your equipment to see it here.'
                : 'Try a different filter or clear the search.'}
            </Typography>
          </S.Card>
        )}

        {!isPhone && card}
      </S.MapArea>
      {isPhone && card}
    </S.Root>
  );
};

const EquipmentRow: React.FC<{ item: EquipmentItem; onOpen: (id: number) => void }> = ({ item, onOpen }) => (
  <S.ResultRow type="button" onClick={() => onOpen(item.id)}>
    <S.Dot dot={PLACE_COLORS[item.placeType]} />
    <span className="text">
      <b>{item.name}</b>
      <span>{[item.available ? 'Available' : 'In use', item.tag].filter(Boolean).join(' · ')}</span>
    </span>
  </S.ResultRow>
);
