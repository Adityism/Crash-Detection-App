import React, { useRef, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, PolylineF } from '@react-google-maps/api';
import { MapViewProps } from './MapProvider';

const containerStyle = {
  width: '100%',
  height: '100vh',
};

export default function GoogleMapComponent({ lat, lng, points }: MapViewProps) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const startPosRef = useRef<{ lat: number; lng: number } | null>(null);

  const onLoad = React.useCallback(function callback(map: google.maps.Map) {
    mapRef.current = map;
  }, []);

  const onUnmount = React.useCallback(function callback(map: google.maps.Map) {
    mapRef.current = null;
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!markerRef.current) {
      markerRef.current = new google.maps.Marker({ position: { lat, lng }, map: mapRef.current });
      startPosRef.current = { lat, lng };
      return;
    }

    const duration = 1000;
    const start = startPosRef.current ?? { lat, lng };
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    startTimeRef.current = null;
    const step = (ts: number) => {
      if (!startTimeRef.current) startTimeRef.current = ts;
      const elapsed = ts - startTimeRef.current;
      const t = Math.min(1, elapsed / duration);
      const curLat = start.lat + (lat - start.lat) * t;
      const curLng = start.lng + (lng - start.lng) * t;
      markerRef.current!.setPosition({ lat: curLat, lng: curLng });
      if (elapsed < duration) {
        animationRef.current = requestAnimationFrame(step);
      } else {
        startPosRef.current = { lat, lng };
      }
    };
    animationRef.current = requestAnimationFrame(step);
    mapRef.current.panTo({ lat, lng });
  }, [lat, lng]);

  if (!isLoaded) return <div>Loading...</div>;

  const path = points.map(p => ({ lat: p[0], lng: p[1] }));

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={{ lat, lng }}
      zoom={15}
      onLoad={onLoad}
      onUnmount={onUnmount}
    >
      {/* Marker is handled manually to support smooth animation */}
      <PolylineF path={path} options={{ strokeColor: '#888', strokeWeight: 8 }} />
    </GoogleMap>
  );
}
