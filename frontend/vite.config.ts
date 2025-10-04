import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    sourcemap: false,
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('mapbox-gl')) return 'vendor_mapbox';
            if (id.includes('@react-google-maps')) return 'vendor_googlemaps';
            return 'vendor';
          }
        },
      },
    },
  },
});
