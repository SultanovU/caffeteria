import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
 build: {
  outDir: '../public/coffee-3d', emptyOutDir: true,
  lib: { entry: fileURLToPath(new URL('./main.js', import.meta.url)), formats: ['es'], fileName: ()=>'scene.js', cssFileName:'scene' }
 }
});
