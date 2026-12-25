import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  // Sin esto se podría publicar por descuido con la semilla de prueba, que es pública.
  if (command === 'build' && !loadEnv(mode, process.cwd(), 'VITE_').VITE_SEMILLA) {
    throw new Error('Falta VITE_SEMILLA. En local va en .env.local; en Vercel, en Settings > Environment Variables.');
  }
  return {};
});
