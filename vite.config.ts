import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Vercel Analytics: solo en la web publicada, ni en local ni en las versiones de prueba. */
const visitas: Plugin = {
  name: 'visitas',
  transformIndexHtml: () => (process.env.VERCEL_ENV === 'production'
    ? [{ tag: 'script', attrs: { defer: true, src: '/_vercel/insights/script.js' }, injectTo: 'head' }]
    : []),
};

/** Escribe dist/sw.js con la lista de lo que hay que guardar para jugar sin conexión. */
const sinConexion: Plugin = {
  name: 'sin-conexion',
  apply: 'build',
  writeBundle({ dir }) {
    if (!dir) throw new Error('Falta la carpeta de salida.');
    const archivos = readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .map((a) => a.split(sep).join('/'))
      .filter((a) => /\.(html|js|css|woff2|svg|webmanifest)$/.test(a) && a !== 'sw.js')
      .sort();
    const suma = createHash('sha256');
    for (const a of archivos) suma.update(a).update(readFileSync(join(dir, a)));
    const rutas = archivos.map((a) => `/${a}`.replace(/\/index\.html$/, '/'));
    const plantilla = readFileSync('src/sw.js', 'utf8');
    writeFileSync(join(dir, 'sw.js'), plantilla
      .replace('__VERSION__', suma.update(plantilla).digest('hex').slice(0, 12))
      .replace("['__ARCHIVOS__']", JSON.stringify(rutas)));
  },
};

export default defineConfig(({ command, mode }) => {
  // Sin esto se podría publicar por descuido con la semilla de prueba, que es pública.
  if (command === 'build' && !loadEnv(mode, process.cwd(), 'VITE_').VITE_SEMILLA) {
    throw new Error('Falta VITE_SEMILLA. En local va en .env.local; en Vercel, en Settings > Environment Variables.');
  }
  return {
    plugins: [visitas, sinConexion],
    // Una página por idioma. Solo cambia la cabecera: el juego es el mismo.
    build: { rolldownOptions: { input: ['index.html', 'en/index.html'] } },
  };
});
