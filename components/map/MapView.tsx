"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import { CATEGORY_STYLE } from "@/components/projects/category";
import type { MapProject } from "@/lib/projects";

/** Ethiopia, with some margin so edge markers aren't clipped. */
const CENTER: [number, number] = [9.15, 40.49];
const BOUNDS: [[number, number], [number, number]] = [
  [1.5, 30.5],
  [17.5, 50.5],
];

type Props = {
  projects: MapProject[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  onTilesFailed: () => void;
};

/**
 * Leaflet map (client only: Leaflet needs `window`). Circle markers use the category colour with a
 * white border, so they read on any tile. Markers are a mouse/touch convenience: the list next to
 * the map is the keyboard and screen-reader path (Leaflet markers aren't reliably keyboard accessible).
 */
export default function MapView({ projects, selectedSlug, onSelect, onTilesFailed }: Props) {
  const selected = projects.find((p) => p.slug === selectedSlug) ?? null;

  return (
    <MapContainer
      center={CENTER}
      zoom={6}
      minZoom={5}
      maxBounds={BOUNDS}
      maxBoundsViscosity={0.8}
      scrollWheelZoom
      className="size-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        eventHandlers={{ tileerror: onTilesFailed }}
      />
      {projects.map((p) => {
        const isSelected = p.slug === selectedSlug;
        return (
          <CircleMarker
            key={`${p.slug}-${isSelected}`}
            center={[p.lat, p.lng]}
            radius={isSelected ? 13 : 9}
            pathOptions={{
              color: isSelected ? "#0b2e24" : "#ffffff",
              weight: isSelected ? 4 : 2,
              fillColor: CATEGORY_STYLE[p.category].hex,
              fillOpacity: 1,
            }}
            eventHandlers={{ click: () => onSelect(p.slug) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              {p.name}
            </Tooltip>
          </CircleMarker>
        );
      })}
      <FlyToSelected target={selected ? [selected.lat, selected.lng] : null} />
      <KeepSizeInSync />
    </MapContainer>
  );
}

function FlyToSelected({ target }: { target: [number, number] | null }) {
  const map = useMap();
  const lat = target?.[0];
  const lng = target?.[1];
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    // The map may have just been revealed (phone Map/List toggle) while Leaflet still thinks it is
    // 0px wide; animating from that state produces NaN coordinates. Re-measure first, and jump without
    // animation if it still has no size.
    map.invalidateSize({ pan: false });
    const size = map.getSize();
    const zoom = Math.max(map.getZoom(), 7);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (size.x === 0 || size.y === 0 || reduce) map.setView([lat, lng], zoom, { animate: false });
    else map.flyTo([lat, lng], zoom, { duration: 0.8 });
  }, [map, lat, lng]);
  return null;
}

/** Leaflet measures its container once; re-measure when it's resized or revealed (mobile Map/List toggle). */
export function KeepSizeInSync() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
