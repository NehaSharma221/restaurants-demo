import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface RestaurantMapProps {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  mapsUrl?: string;
}

export const RestaurantMap: React.FC<RestaurantMapProps> = ({
  name,
  address,
  latitude,
  longitude,
  mapsUrl,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [infoOpen, setInfoOpen] = useState(true);
  const position = { lat: Number(latitude) || 12.9716, lng: Number(longitude) || 77.5946 };
  const directionsHref =
    mapsUrl && mapsUrl.startsWith('http')
      ? mapsUrl
      : `https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`;

  return (
    <div className="rounded-xl overflow-hidden border border-[#E9E0D3] bg-white shadow-sm">
      <div className="relative w-full h-[380px] bg-[#EFE9DF]">
        {apiKey ? (
          <APIProvider apiKey={apiKey} language="en" region="IN">
            <GoogleMap
              defaultCenter={position}
              center={position}
              defaultZoom={15}
              mapId="DEMO_MAP_ID"
              gestureHandling="cooperative"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <AdvancedMarker
                position={position}
                title={name}
                onClick={() => setInfoOpen((prev) => !prev)}
              >
                <Pin background="#171717" borderColor="#C7A56B" glyphColor="#C7A56B" scale={1.15} />
              </AdvancedMarker>
              {infoOpen && (
                <InfoWindow position={position} onCloseClick={() => setInfoOpen(false)}>
                  <div className="p-1 max-w-[220px]">
                    <p className="font-semibold text-sm text-[#171717]">{name}</p>
                    <p className="text-xs text-neutral-600 mt-0.5">{address}</p>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </APIProvider>
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#F8F5EF]">
            <MapPin className="w-8 h-8 text-[#C7A56B] mb-2" />
            <p className="font-display text-xl text-[#171717]">{name}</p>
            <p className="text-sm text-neutral-600 mt-1 max-w-md">{address}</p>
            <p className="text-xs font-mono-tabular text-neutral-500 mt-2">
              {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
            </p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 bg-white border-t border-[#E9E0D3]">
        <div className="text-sm text-neutral-700">
          <span className="font-medium text-[#171717]">{address}</span>
          <span className="mx-2 text-neutral-300">·</span>
          <span className="font-mono-tabular text-xs text-neutral-500">
            {position.lat.toFixed(4)}° N, {position.lng.toFixed(4)}° E
          </span>
        </div>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#171717] text-white rounded-lg hover:bg-[#2C2C2C] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Get Directions</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
