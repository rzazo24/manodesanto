/**
 * Botón de instalar. Solo aparece si sirve de algo: donde el navegador deja
 * instalar desde la página, o en iPhone y iPad, donde se explica cómo.
 */
import { el } from './dom.ts';

/** Aún no está en los tipos de TypeScript: solo lo tienen los navegadores basados en Chromium. */
interface AvisoDeInstalar extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let aviso: AvisoDeInstalar | null = null;
const alCambiar = new Set<() => void>();
const cambia = (nuevo: AvisoDeInstalar | null): void => {
  aviso = nuevo;
  for (const f of alCambiar) f();
};

/** Se llama al arrancar: el navegador avisa una vez, quizá antes de que haya portada. */
export function vigilarInstalacion(): void {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    cambia(e as AvisoDeInstalar);
  });
  window.addEventListener('appinstalled', () => cambia(null));
}

/** Los iPad modernos dicen ser un Mac, pero con pantalla táctil. */
export const esIOS = (agente: string, toques: number): boolean =>
  /iPhone|iPad|iPod/.test(agente) || (agente.includes('Macintosh') && toques > 1);

export function crearInstalar(): HTMLElement {
  const ios = esIOS(navigator.userAgent, navigator.maxTouchPoints);
  const instalada = matchMedia('(display-mode: standalone)').matches;
  const ayuda = el('p', { class: 'copiado', role: 'status' });
  const caja = el('div', { class: 'compartir' },
    el('button', {
      type: 'button', class: 'discreto',
      click: async () => {
        if (!aviso) {
          ayuda.textContent = 'Pulse Compartir en el navegador y elija «Añadir a pantalla de inicio». Una vez instalado, el juego lleva su propia racha, aparte de la de aquí.';
          ayuda.scrollIntoView({ block: 'nearest' });
          return;
        }
        // Cada aviso vale para una sola vez, se acepte o no.
        const este = aviso;
        cambia(null);
        await este.prompt().catch(() => {});
      },
    }, 'Instalar'),
    ayuda);
  const pintar = (): void => { caja.hidden = instalada || !(aviso || ios); };
  alCambiar.add(pintar);
  pintar();
  return caja;
}
