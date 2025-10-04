import React, { useRef, useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MapViewProps } from './MapProvider';
import LiveMarker from '../LiveMarker';
import PolylineLayer from '../PolylineLayer';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

export default function MapboxMap({ lat, lng, points }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (map.current) return; // initialize map only once
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [lng, lat],
      zoom: 15,
    });
  }, [lat, lng]);

  return (
    <div ref={mapContainer} style={{ width: '100%', height: '100vh' }}>
      {map.current && <LiveMarker map={map.current} lat={lat} lng={lng} />}
      {map.current && <PolylineLayer map={map.current} points={points} />}
    </div>
  );
}
