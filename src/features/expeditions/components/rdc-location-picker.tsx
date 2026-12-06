import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const rdcBounds: [[number, number], [number, number]] = [[-13.7, 11.7], [5.8, 31.7]];
const navigationBounds: [[number, number], [number, number]] = [[-18, 8], [10, 35]];

// Le fond est configurable ; les coordonnées des étapes restent indépendantes du fournisseur.
const tileUrl = String(import.meta.env.VITE_HERITIA_MAP_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png");
const attribution = String(import.meta.env.VITE_HERITIA_MAP_ATTRIBUTION
  ?? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors');

function SelectOnMap({ onChange }: { onChange: (latitude: number, longitude: number) => void }) {
  useMapEvents({
    click(event) {
      onChange(Number(event.latlng.lat.toFixed(5)), Number(event.latlng.lng.toFixed(5)));
    },
  });
  return null;
}

function LocateSelection({ latitude, longitude }: { latitude?: number; longitude?: number }) {
  const map = useMap();
  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined) {
      map.panTo([latitude, longitude], { animate: false });
    }
  }, [latitude, longitude, map]);
  return latitude !== undefined && longitude !== undefined
    ? <CircleMarker center={[latitude, longitude]} radius={8} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#047857", fillOpacity: 1 }} />
    : null;
}

export function RdcLocationPicker({ latitude, longitude, onChange }: {
  latitude?: number;
  longitude?: number;
  onChange: (latitude: number, longitude: number) => void;
}) {
  return <div className="space-y-2">
    <div className="overflow-hidden rounded-xl border border-border" role="group" aria-label="Carte de la RDC pour positionner cette étape">
      <MapContainer
        bounds={rdcBounds}
        maxBounds={navigationBounds}
        maxBoundsViscosity={1}
        minZoom={4}
        maxZoom={17}
        scrollWheelZoom={false}
        className="h-64 w-full sm:h-80"
      >
        <TileLayer key={tileUrl} url={tileUrl} attribution={attribution} maxZoom={17} />
        <SelectOnMap onChange={onChange} />
        <LocateSelection latitude={latitude} longitude={longitude} />
      </MapContainer>
    </div>
    <p className="text-xs text-muted-foreground">Cliquez sur la carte pour placer le point de contrôle. Utilisez les boutons + et − pour ajuster la vue. Les coordonnées sont conservées si le fond de carte change.</p>
  </div>;
}
