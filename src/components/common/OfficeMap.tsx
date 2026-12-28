import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface OfficeMapProps {
  latitude: number;
  longitude: number;
  address: string;
  cityRegion: string;
  quotaExceeded: boolean;
}

function OfficeMarker({
  latitude,
  longitude,
  address,
  cityRegion,
}: {
  latitude: number;
  longitude: number;
  address: string;
  cityRegion: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: latitude, lng: longitude }}
        title="Kantor LBH Ansor Tangerang Selatan"
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#154A14" borderColor="#10380F" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#292929]">
            <p className="font-semibold text-sm text-[#154A14]">LBH Ansor Tangerang Selatan</p>
            <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">{address}</p>
            <p className="text-[11px] text-[#6B7280] mt-0.5">{cityRegion}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function OfficeMap({
  latitude,
  longitude,
  address,
  cityRegion,
  quotaExceeded,
}: OfficeMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  if (!apiKey || quotaExceeded) {
    return (
      <div className="h-[340px] w-full bg-[#EAF1E8] border border-[#E5E7EB] rounded-lg flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#154A14] mb-3">
          <MapPin className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="font-heading font-semibold text-base text-[#292929]">
          Lokasi Layanan Tangerang Selatan
        </p>
        <p className="text-sm text-[#6B7280] mt-1 max-w-md">{address}</p>
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#154A14] text-white text-xs font-semibold rounded-lg hover:bg-[#10380F] transition-colors"
        >
          <span>Buka di Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="border border-[#E5E7EB] rounded-lg overflow-hidden bg-[#F7F9F6]">
      <div className="h-[360px] w-full">
        <APIProvider apiKey={apiKey} libraries={['marker']} language="id" region="ID">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultZoom={13}
            defaultCenter={{ lat: latitude, lng: longitude }}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          >
            <OfficeMarker
              latitude={latitude}
              longitude={longitude}
              address={address}
              cityRegion={cityRegion}
            />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="px-4 py-3 bg-white border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
        <span>Wilayah Layanan: {cityRegion} (Titik Koordinat Pratinjau)</span>
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#154A14] hover:text-[#10380F]"
        >
          <span>Petunjuk Arah</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
