import { useCallback, useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

export interface NearbyServicePlace {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  googleMapsUri?: string;
  category: 'police' | 'hospital';
}

interface SakhiMapProps {
  center: { lat: number; lng: number };
  userLabel?: string;
  nearbyType?: 'police' | 'hospital' | 'none';
  onNearbyLoaded?: (places: NearbyServicePlace[]) => void;
  heightClassName?: string;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function NearbyPlacesFetcher({
  centerLat,
  centerLng,
  nearbyType,
  onLoaded,
  onSelectPlace,
  selectedPlace,
}: {
  centerLat: number;
  centerLng: number;
  nearbyType: 'police' | 'hospital' | 'none';
  onLoaded?: (places: NearbyServicePlace[]) => void;
  onSelectPlace: (p: NearbyServicePlace | null) => void;
  selectedPlace: NearbyServicePlace | null;
}) {
  const placesLib = useMapsLibrary('places');
  const [places, setPlaces] = useState<NearbyServicePlace[]>([]);
  const [markerRef, anchorMarker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (!placesLib || nearbyType === 'none') {
      setPlaces([]);
      onLoaded?.([]);
      return;
    }

    const targetType: 'police' | 'hospital' = nearbyType;
    let cancelled = false;
    async function search() {
      try {
        const { places: results } = await placesLib!.Place.searchNearby({
          fields: ['id', 'displayName', 'location', 'formattedAddress', 'googleMapsURI'],
          locationRestriction: {
            center: { lat: centerLat, lng: centerLng },
            radius: 5000,
          },
          includedPrimaryTypes: [targetType],
          maxResultCount: 8,
        });

        if (cancelled) return;
        interface NearbyPlaceResult {
          id: string;
          displayName?: string | null;
          formattedAddress?: string | null;
          googleMapsURI?: string | null;
          location?: { lat: () => number; lng: () => number } | null;
        }
        const mapped: NearbyServicePlace[] = ((results as NearbyPlaceResult[] | undefined) || [])
          .filter((p) => Boolean(p.location))
          .map((p) => ({
            id: p.id,
            name: p.displayName || 'Emergency Service',
            address: p.formattedAddress || 'Address unavailable',
            lat: p.location!.lat(),
            lng: p.location!.lng(),
            googleMapsUri: p.googleMapsURI || undefined,
            category: targetType,
          }));

        setPlaces(mapped);
        onLoaded?.(mapped);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || msg.includes('OVER_QUERY_LIMIT')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setPlaces([]);
          onLoaded?.([]);
        }
      }
    }

    void search();
    return () => {
      cancelled = true;
    };
  }, [placesLib, centerLat, centerLng, nearbyType]);

  return (
    <>
      {places.map((p) => (
        <AdvancedMarker
          key={p.id}
          position={{ lat: p.lat, lng: p.lng }}
          title={p.name}
          ref={selectedPlace?.id === p.id ? markerRef : undefined}
          onClick={() => onSelectPlace(p)}
        >
          <Pin
            background={p.category === 'police' ? '#27272A' : '#DC2626'}
            borderColor="#E1E4E8"
            glyphColor="#FFFFFF"
            scale={0.95}
          />
        </AdvancedMarker>
      ))}
      {selectedPlace && anchorMarker && (
        <InfoWindow anchor={anchorMarker} onCloseClick={() => onSelectPlace(null)}>
          <div className="max-w-xs p-1 text-[#121316]">
            <p className="text-sm font-semibold">{selectedPlace.name}</p>
            <p className="mt-1 text-xs text-neutral-700">{selectedPlace.address}</p>
            {selectedPlace.googleMapsUri && (
              <a
                href={selectedPlace.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] underline"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function SakhiMap({
  center,
  userLabel = 'Your Current Position',
  nearbyType = 'none',
  onNearbyLoaded,
  heightClassName = 'h-[420px]',
}: SakhiMapProps) {
  const [selectedPlace, setSelectedPlace] = useState<NearbyServicePlace | null>(null);

  const handleSelect = useCallback((p: NearbyServicePlace | null) => {
    setSelectedPlace(p);
  }, []);

  if (!MAPS_API_KEY) {
    return (
      <div
        className={`${heightClassName} flex w-full flex-col items-center justify-center rounded-xl border border-[#2A2D34] bg-[#181A1F] p-6 text-center`}
      >
        <MapPin className="h-8 w-8 text-[#DC2626]" />
        <p className="mt-3 text-sm font-semibold text-white">Google Maps Key Pending</p>
        <p className="mt-1 max-w-md text-xs text-[#9AA1AD]">
          Configure <span className="font-mono">VITE_GOOGLE_MAPS_API_KEY</span> to render the live map. Coordinates:{' '}
          <span className="font-mono tabular-nums">
            {center.lat.toFixed(5)}, {center.lng.toFixed(5)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className={`${heightClassName} w-full overflow-hidden rounded-xl border border-[#2A2D34] bg-[#181A1F]`}>
      <APIProvider apiKey={MAPS_API_KEY} libraries={['places', 'marker']}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          center={center}
          defaultZoom={14}
          gestureHandling="greedy"
          disableDefaultUI={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker position={center} title={userLabel}>
            <Pin background="#DC2626" borderColor="#FFFFFF" glyphColor="#FFFFFF" scale={1.15} />
          </AdvancedMarker>
          <NearbyPlacesFetcher
            centerLat={center.lat}
            centerLng={center.lng}
            nearbyType={nearbyType}
            onLoaded={onNearbyLoaded}
            onSelectPlace={handleSelect}
            selectedPlace={selectedPlace}
          />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
