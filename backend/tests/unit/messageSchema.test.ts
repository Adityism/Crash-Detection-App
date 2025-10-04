import { validatePointMessage, validatePointBatch } from '../../src/services/messageSchema';

describe('Point message schema validation', () => {
  it('validates correct message', () => {
    expect(validatePointMessage({ lat: 1, lng: 2, ts: 123 })).toBe(true);
    expect(validatePointMessage({ lat: 1, lng: 2, ts: 123, accuracy: 5, speed: 10, heading: 90 })).toBe(true);
  });
  it('rejects invalid message', () => {
    expect(validatePointMessage({ lat: 'a', lng: 2, ts: 123 })).toBe(false);
    expect(validatePointMessage({ lat: 1, lng: 2 })).toBe(false);
    expect(validatePointMessage({ lat: 1, lng: 2, ts: 123, accuracy: 'bad' })).toBe(false);
  });
  it('validates batch', () => {
    expect(validatePointBatch([{ lat: 1, lng: 2, ts: 123 }, { lat: 3, lng: 4, ts: 456 }])).toBe(true);
    expect(validatePointBatch([{ lat: 1, lng: 2 }])).toBe(false);
  });
});
