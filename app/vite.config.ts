import { defineConfig, loadEnv, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** No app de produção, a página só pode conversar com o seu servidor. */
const seguranca = (server: string): Plugin => ({
  name: 'csp',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy', content: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' ${server} ${server.replace(/^http/, 'ws')}; worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'` } }],
});

export default defineConfig(({ mode }) => {
  const server = loadEnv(mode, '.', 'VITE_').VITE_SERVER_URL ?? (mode === 'production' ? 'https://gororoba.onrender.com' : 'http://localhost:8080');
  if (mode === 'production' && process.env.LOJA && !server.startsWith('https://')) throw new Error('Para publicar, defina VITE_SERVER_URL com o endereço https do servidor.');
  return {
    base: './',
    server: { port: 5173, fs: { allow: ['..'] } },
    build: { target: 'es2021', outDir: mode === 'demo' ? 'dist-demo' : 'dist', chunkSizeWarningLimit: 900, assetsInlineLimit: mode === 'demo' ? 1e8 : 4096 },
    // A prévia é um único arquivo HTML que abre em qualquer lugar.
    plugins: mode === 'demo' ? [viteSingleFile()] : mode === 'production' ? [seguranca(server)] : [],
  };
});
