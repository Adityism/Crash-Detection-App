export interface StatPoint {
  lat: number;
  lng: number;
  ts: number;
}

export function haversineDistanceMeters(a: StatPoint, b: StatPoint): number {
  const R = 6371000;
  const toRad = (d: number) => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLng/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function computeStats(points: StatPoint[]) {
  if (points.length === 0) return { distanceMeters: 0, durationSeconds: 0, avgSpeedMps: 0 };
  let distance = 0;
  for (let i = 1; i < points.length; i++) {
    distance += haversineDistanceMeters(points[i-1], points[i]);
  }
  const duration = (points[points.length-1].ts - points[0].ts) / 1000;
  const avgSpeed = duration > 0 ? distance / duration : 0;
  return { distanceMeters: distance, durationSeconds: duration, avgSpeedMps: avgSpeed };
}

