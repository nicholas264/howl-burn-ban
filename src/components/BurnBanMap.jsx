import { Fragment } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const STAGE_COLORS = {
  1: '#F5C518',
  2: '#DC440A',
  3: '#8B0000',
};

// Fly to selected feature
function FlyTo({ feature }) {
  const map = useMap();
  if (feature) map.flyTo([feature.lat, feature.lng], 8, { duration: 0.8 });
  return null;
}

export default function BurnBanMap({ features, selected, onSelect, filterKey = 'all' }) {
  return (
    <MapContainer
      center={[39.5, -98.5]}
      zoom={4}
      minZoom={3}
      maxZoom={12}
      style={{ width: '100%', height: '100%' }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />

      <Fragment key={filterKey}>
        {features.map(f => (
          <CircleMarker
            key={f.id}
            center={[f.lat, f.lng]}
            radius={selected?.id === f.id ? 18 : 12}
            pathOptions={{
              color: STAGE_COLORS[f.stage],
              fillColor: STAGE_COLORS[f.stage],
              fillOpacity: selected?.id === f.id ? 0.95 : 0.75,
              weight: selected?.id === f.id ? 3 : 1.5,
            }}
            eventHandlers={{ click: () => onSelect(f) }}
          >
            <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
              <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                <strong>{f.name}</strong><br />
                Stage {f.stage} Burn Ban · {f.state}
              </div>
            </Tooltip>
          </CircleMarker>
        ))}
      </Fragment>

      <FlyTo feature={selected} />
    </MapContainer>
  );
}
