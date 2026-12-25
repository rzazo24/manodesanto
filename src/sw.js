/**
 * Permite jugar sin conexión. La compilación rellena VERSION y ARCHIVOS (vite.config.ts).
 * Con conexión, la página se pide siempre a la red: nadie se queda en una versión vieja.
 */
const PREFIJO = 'mano-de-santo-';
const CACHE = PREFIJO + '__VERSION__';
const ARCHIVOS = ['__ARCHIVOS__'];
const PACIENCIA = 4000;

const guardado = async (que) => (await caches.open(CACHE)).match(que, { ignoreVary: true });

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((claves) =>
    Promise.all(claves.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k)))));
});

/** La red, salvo que falle o tarde demasiado: entonces, la copia guardada. */
async function pagina(peticion, ruta) {
  const red = fetch(peticion);
  const copia = await guardado(ruta).catch(() => undefined);
  if (!copia) return red;
  const tarde = new Promise((listo) => { setTimeout(() => listo(copia), PACIENCIA); });
  return Promise.race([red.then((r) => (r.status >= 500 ? copia : r)), tarde]).catch(() => copia);
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/_vercel/')) return;
  if (e.request.mode === 'navigate') {
    // Una página por idioma, y las dos se guardan juntas.
    const ruta = { '/': '/', '/en': '/en/', '/en/': '/en/' }[url.pathname];
    if (ruta) e.respondWith(pagina(e.request, ruta));
    return;
  }
  e.respondWith(guardado(e.request).catch(() => undefined).then((copia) => copia ?? fetch(e.request)));
});
