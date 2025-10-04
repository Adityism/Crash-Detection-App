import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

interface LiveMarkerProps {
  map: mapboxgl.Map | null;
  lat: number;
  lng: number;
}

export default function LiveMarker({ map, lat, lng }: LiveMarkerProps) {
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startPosition = useRef<[number, number] | null>(null);
  const startTime = useRef<number | null>(null);

  useEffect(() => {
    if (!map) return;

    if (!markerRef.current) {
      markerRef.current = new mapboxgl.Marker().setLngLat([lng, lat]).addTo(map);
    }

    const animateMarker = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const duration = 1000; // 1 second animation

      if (elapsed < duration && startPosition.current) {
        const progress = elapsed / duration;
        const currentLng = startPosition.current[0] + (lng - startPosition.current[0]) * progress;
        const currentLat = startPosition.current[1] + (lat - startPosition.current[1]) * progress;
        markerRef.current?.setLngLat([currentLng, currentLat]);
        animationFrameRef.current = requestAnimationFrame(animateMarker);
      } else {
        markerRef.current?.setLngLat([lng, lat]);
        startPosition.current = [lng, lat];
        startTime.current = null;
      }
    };

    if (markerRef.current) {
      const currentLngLat = markerRef.current.getLngLat();
      startPosition.current = [currentLngLat.lng, currentLngLat.lat];
      startTime.current = null; // Reset start time for new animation
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(animateMarker);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [map, lat, lng]);

  return null;
}
