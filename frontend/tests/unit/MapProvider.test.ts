import { vi } from 'vitest';
import { MapView } from '../../src/components/MapView/MapProvider';

describe('MapProvider', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should load GoogleMap when VITE_MAP_VENDOR is mapbox (forced to google)', async () => {
    vi.stubEnv('VITE_MAP_VENDOR', 'mapbox');
    const { MapView } = await import('../../src/components/MapView/MapProvider');
    const GoogleMap = (await import('../../src/components/MapView/GoogleMap')).default;
    expect(MapView).toBe(GoogleMap);
  });

  it('should load GoogleMap when VITE_MAP_VENDOR is google', async () => {
    vi.stubEnv('VITE_MAP_VENDOR', 'google');
    const { MapView } = await import('../../src/components/MapView/MapProvider');
    const GoogleMap = (await import('../../src/components/MapView/GoogleMap')).default;
    expect(MapView).toBe(GoogleMap);
  });

  it('should load GoogleMap by default when VITE_MAP_VENDOR is not set', async () => {
    vi.stubEnv('VITE_MAP_VENDOR', '');
    const { MapView } = await import('../../src/components/MapView/MapProvider');
    const GoogleMap = (await import('../../src/components/MapView/GoogleMap')).default;
    expect(MapView).toBe(GoogleMap);
  });
});
