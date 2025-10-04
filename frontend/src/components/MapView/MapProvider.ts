import { ComponentType } from 'react';
import MapboxMap from './MapboxMap';
import GoogleMap from './GoogleMap';

export interface MapViewProps {
  lat: number;
  lng: number;
  points: [number, number][];
}

const mapVendor = import.meta.env.VITE_MAP_VENDOR || 'google';

export const MapView: ComponentType<MapViewProps> =
  mapVendor === 'mapbox' ? MapboxMap : GoogleMap;
