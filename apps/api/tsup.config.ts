import { defineConfig } from 'tsup';

// Compila la API a un solo archivo JavaScript en dist/ para producción.
// "@fitplan/shared" se incluye dentro del bundle porque está escrito en TypeScript.
export default defineConfig({
  entry: ['src/server.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  noExternal: ['@fitplan/shared'],
});
