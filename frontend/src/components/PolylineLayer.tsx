import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';

interface PolylineLayerProps {
  map: mapboxgl.Map | null;
  points: [number, number][];
}

export default function PolylineLayer({ map, points }: PolylineLayerProps) {
  useEffect(() => {
    if (!map) return;

    const sourceId = 'polyline';

    const ensureSourceAndLayer = () => {
      const existing = map.getSource(sourceId) as mapboxgl.GeoJSONSource | undefined;
      if (!existing) {
        map.addSource(sourceId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: points,
            },
          },
        });
      }
      if (!map.getLayer(sourceId)) {
        map.addLayer({
          id: sourceId,
          type: 'line',
          source: sourceId,
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
          },
          paint: {
            'line-color': '#888',
            'line-width': 8,
          },
        });
      }
    };

    if (map.isStyleLoaded()) {
      ensureSourceAndLayer();
    } else {
      const onLoad = () => {
        ensureSourceAndLayer();
      };
      map.once('load', onLoad);
    }

    const source = map.getSource(sourceId) as mapboxgl.GeoJSONSource | undefined;
    if (source) {
      source.setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: points,
        },
      });
    }

  }, [map, points]);

  return null;
}
