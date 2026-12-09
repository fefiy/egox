"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";

const ETHIOPIA_CENTER: [number, number] = [9.15, 40.49];

type Props = {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
};

/**
 * Free OpenStreetMap coordinate picker. Clicking anywhere on the map records latitude and
 * longitude for the project without requiring any API key.
 */
export default function LocationPickerMap({ lat, lng, onPick }: Props) {
  const hasCoords = lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng);
  const center: [number, number] = hasCoords ? [lat, lng] : ETHIOPIA_CENTER;

  return (
    <MapContainer
      center={center}
      zoom={hasCoords ? 11 : 6}
      minZoom={4}
      scrollWheelZoom={false}
      className="h-64 w-full cursor-crosshair rounded-xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        className="egox-tiles"
      />
      <ClickHandler onPick={onPick} />
      <SyncView lat={hasCoords ? lat : null} lng={hasCoords ? lng : null} />
      {hasCoords && (
        <CircleMarker
          center={[lat, lng]}
          radius={10}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#14704f",
            fillOpacity: 1,
          }}
        />
      )}
    </MapContainer>
  );
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function SyncView({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (lat === null || lng === null) return;
    map.setView([lat, lng], Math.max(map.getZoom(), 10), { animate: true });
  }, [lat, lng, map]);
  return null;
}
