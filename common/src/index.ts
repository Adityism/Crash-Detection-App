// Shared types and constants will go here
export type SessionStatus = 'live' | 'paused' | 'ended';

export interface LocationPoint {
  lat: number;
  lng: number;
  ts: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
}
