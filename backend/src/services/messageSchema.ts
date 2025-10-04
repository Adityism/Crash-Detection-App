export interface PointMessage {
  lat: number;
  lng: number;
  ts: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}

export function validatePointMessage(obj: any): obj is PointMessage {
  return (
    typeof obj === 'object' &&
    typeof obj.lat === 'number' &&
    typeof obj.lng === 'number' &&
    typeof obj.ts === 'number' &&
    (obj.accuracy === undefined || typeof obj.accuracy === 'number') &&
    (obj.speed === undefined || typeof obj.speed === 'number') &&
    (obj.heading === undefined || typeof obj.heading === 'number')
  );
}

export function validatePointBatch(arr: any): arr is PointMessage[] {
  return Array.isArray(arr) && arr.every(validatePointMessage);
}
