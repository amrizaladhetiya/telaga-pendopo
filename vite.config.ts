import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Checks if an optional user-supplied audio file exists inside public/audio/
 * at build time (and dynamically in dev) so the player stays cleanly disabled
 * with zero 404 requests when no licensed local audio file has been supplied.
 */
function optionalLocalAudioPlugin(): Plugin {
  const virtualId = 'virtual:telaga-audio';
  const resolvedId = `\0${virtualId}`;

  const findLocalAudio = (): string | null => {
    const audioDir = path.resolve(process.cwd(), 'public', 'audio');
    if (!fs.existsSync(audioDir)) return null;
    const candidates = fs
      .readdirSync(audioDir)
      .filter((name) => /\.(mp3|m4a|ogg|opus|wav)$/i.test(name));
    if (candidates.length === 0) return null;
    return `/audio/${candidates[0]}`;
  };

  return {
    name: 'telaga-optional-local-audio',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      return undefined;
    },
    load(id) {
      if (id === resolvedId) {
        return `export const DETECTED_LOCAL_AUDIO = ${JSON.stringify(findLocalAudio())};`;
      }
      return undefined;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), optionalLocalAudioPlugin()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core': ['three'],
          'r3f-vendor': ['@react-three/fiber', '@react-three/drei'],
          'motion-vendor': ['gsap'],
        },
      },
    },
  },
  server: {
    port: 5175,
    host: true,
    allowedHosts: true,
  },
  preview: {
    port: 4175,
    host: true,
    allowedHosts: true,
  },
});
