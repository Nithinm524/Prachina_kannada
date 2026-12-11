import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import net from 'net';
import path from 'path';
import {defineConfig} from 'vite';

function checkTcpPort(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({host, port});
    socket.setTimeout(300);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => resolve(false));
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

export default defineConfig(() => {
  const proxyTarget = process.env.VITE_BACKEND_PROXY_TARGET || 'http://127.0.0.1:8001';
  let backendHost = '127.0.0.1';
  let backendPort = 8001;
  try {
    const parsed = new URL(proxyTarget);
    backendHost = parsed.hostname || '127.0.0.1';
    backendPort = Number(parsed.port || 8001);
  } catch {
    // use defaults
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'backend-readiness-proxy-guard',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/api', async (_req, res, next) => {
            const deadline = Date.now() + 2500;
            while (Date.now() < deadline) {
              if (await checkTcpPort(backendHost, backendPort)) {
                next();
                return;
              }
              await new Promise((r) => setTimeout(r, 150));
            }
            if (res.writableEnded) return;
            res.statusCode = 503;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: 'backend_starting',
                message: 'Backend server is starting up. Please retry in a moment.',
              }),
            );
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
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
