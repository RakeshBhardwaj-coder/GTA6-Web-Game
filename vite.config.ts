import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  const includeMusicInBuild = process.env.VITE_INCLUDE_MUSIC === 'true';
  return {
    base: './',
    publicDir: isBuild && !includeMusicInBuild ? false : 'public',
    define: {
      __INCLUDE_EXTERNAL_MUSIC__: JSON.stringify(!isBuild || includeMusicInBuild),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'serve-media-kit-dev',
        apply: 'serve',
        configureServer(server) {
          const mediaKitRoot = path.resolve(__dirname, 'media/crazygames-media');
          const mimeTypes: Record<string, string> = {
            '.html': 'text/html; charset=utf-8',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.mp4': 'video/mp4',
          };
          server.middlewares.use('/crazygames-media', (req, res, next) => {
            const urlPath = (req.url || '/').split('?')[0];
            const rel = urlPath === '/' || urlPath === '' ? 'index.html' : urlPath.replace(/^\/+/, '');
            const filePath = path.resolve(mediaKitRoot, rel);
            if (!filePath.startsWith(mediaKitRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
              return next();
            }
            const ext = path.extname(filePath).toLowerCase();
            res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
