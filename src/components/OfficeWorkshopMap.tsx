import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface OfficeWorkshopMapProps {
  officeAddress: string;
  workshopAddress: string;
  companyName: string;
  activeLocation: 'office' | 'workshop';
}

interface ResolvedPlace {
  key: 'office' | 'workshop';
  label: string;
  address: string;
  formattedAddress: string;
  position: { lat: number; lng: number };
}

function LocationMapInner({
  officeAddress,
  workshopAddress,
  companyName,
  activeLocation,
}: OfficeWorkshopMapProps) {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const [places, setPlaces] = useState<ResolvedPlace[]>([]);
  const [selectedKey, setSelectedKey] = useState<'office' | 'workshop' | null>(activeLocation);
  const [statusMessage, setStatusMessage] = useState<string>('Locating Dhaka addresses...');
  const lastFetchedKeyRef = useRef<string>('');

  const requestKey = `${officeAddress}||${workshopAddress}`;

  useEffect(() => {
    if (!placesLib || !requestKey) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    lastFetchedKeyRef.current = requestKey;

    async function resolveAddresses() {
      const results: ResolvedPlace[] = [];
      const targets: Array<{ key: 'office' | 'workshop'; label: string; address: string }> = [
        { key: 'office', label: `${companyName} — Office`, address: officeAddress },
        { key: 'workshop', label: `${companyName} — Workshop`, address: workshopAddress },
      ];

      for (const target of targets) {
        if (!target.address.trim()) continue;
        try {
          const response = await placesLib!.Place.searchByText({
            textQuery: target.address,
            fields: ['displayName', 'formattedAddress', 'location'],
            language: 'en',
            region: 'BD',
            maxResultCount: 1,
          });
          const match = response.places?.[0];
          if (match?.location) {
            results.push({
              key: target.key,
              label: target.label,
              address: target.address,
              formattedAddress: match.formattedAddress || target.address,
              position: {
                lat: match.location.lat(),
                lng: match.location.lng(),
              },
            });
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }

      if (cancelled) return;
      setPlaces(results);
      if (results.length === 0) {
        setStatusMessage('Unable to pin addresses automatically. Use the Google Maps links below.');
      } else {
        setStatusMessage('');
      }
    }

    resolveAddresses();
    return () => {
      cancelled = true;
    };
  }, [placesLib, requestKey, officeAddress, workshopAddress, companyName]);

  useEffect(() => {
    setSelectedKey(activeLocation);
    const match = places.find((p) => p.key === activeLocation);
    if (map && match) {
      map.panTo(match.position);
      map.setZoom(15);
    }
  }, [activeLocation, map, places]);

  const activePlace = places.find((p) => p.key === selectedKey) || null;
  const fallbackCenter = places[0]?.position || { lat: 23.7272, lng: 90.4203 };

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
      <GoogleMap
        defaultCenter={fallbackCenter}
        defaultZoom={12}
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        gestureHandling="cooperative"
        disableDefaultUI={false}
        className="h-full w-full"
      >
        {places.map((place) => (
          <AdvancedMarker
            key={place.key}
            position={place.position}
            title={place.label}
            onClick={() => setSelectedKey(place.key)}
          >
            <Pin
              background={place.key === 'office' ? '#0b2540' : '#ea580c'}
              borderColor="#ffffff"
              glyphColor="#ffffff"
            />
          </AdvancedMarker>
        ))}
        {activePlace && (
          <InfoWindow
            position={activePlace.position}
            onCloseClick={() => setSelectedKey(null)}
          >
            <div className="max-w-[220px] p-1 text-slate-900">
              <p className="font-display text-sm font-bold">{activePlace.label}</p>
              <p className="mt-1 text-xs leading-snug text-slate-600">{activePlace.address}</p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activePlace.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#ea580c] hover:underline"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {statusMessage && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-md bg-white/95 px-3 py-2 text-xs text-slate-700 shadow">
          {statusMessage}
        </div>
      )}
    </div>
  );
}

export function OfficeWorkshopMap(props: OfficeWorkshopMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="flex h-[380px] flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
        <MapPin className="h-8 w-8 text-[var(--brand-orange)]" />
        <p className="mt-3 font-display text-base font-bold text-[var(--brand-navy)]">
          Google Maps Directions
        </p>
        <p className="mt-1 max-w-md text-sm text-slate-600">
          Interactive map rendering requires the Google Maps API key. You can open either Dhaka facility directly in Google Maps below.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(props.officeAddress)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-navy)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            <span>Motijheel Office</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(props.workshopAddress)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-orange)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--brand-orange-hover)]"
          >
            <span>Keranigarj Workshop</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="BD">
      <LocationMapInner {...props} />
    </APIProvider>
  );
}
