import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Vercel Analytics: solo en la web publicada, ni en local ni en las versiones de prueba. */
const visitas: Plugin = {
  name: 'visitas',
  transformIndexHtml: () => (process.env.VERCEL_ENV === 'production'
    ? [{ tag: 'script', attrs: { defer: true, src: '/_vercel/insights/script.js' }, injectTo: 'head' }]
    : []),
};

export default defineConfig(({ command, mode }) => {
  // Sin esto se podría publicar por descuido con la semilla de prueba, que es pública.
  if (command === 'build' && !loadEnv(mode, process.cwd(), 'VITE_').VITE_SEMILLA) {
    throw new Error('Falta VITE_SEMILLA. En local va en .env.local; en Vercel, en Settings > Environment Variables.');
  }
  return { plugins: [visitas] };
});
