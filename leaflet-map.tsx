'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { Merchant } from '@/lib/types';

const center: [number, number] = [9.0765, 7.3986]; // Nigeria centroid

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="background:#0d2b21;border:2px solid #d4af37;border-radius:50%;width:16px;height:16px;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function LeafletMap({
  merchants,
  onSelect,
}: {
  merchants: Merchant[];
  onSelect: (m: Merchant) => void;
}) {
  return (
    <MapContainer
      center={center}
      zoom={5}
      scrollWheelZoom={false}
      className="h-64 sm:h-80 md:h-96 w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {merchants.map((m) => (
        <Marker
          key={m.id}
          position={[m.latitude as number, m.longitude as number]}
          icon={pinIcon}
          eventHandlers={{ click: () => onSelect(m) }}
        >
          <Popup>{m.business_name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
