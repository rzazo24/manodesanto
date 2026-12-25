/** Idioma de la interfaz. Se cambia solo desde la portada, donde no hay nada a medias en pantalla. */
import type { Caso } from '../logica/generador.ts';
import { traducirCaso } from '../logica/ingles.ts';
import { el } from './dom.ts';
import { type Idioma, almacenLocal, guardarIdioma, leerIdioma } from './guardado.ts';
import { type Textos, TEXTOS } from './textos.ts';

let actual: Idioma = 'es';

/** Cada idioma tiene su dirección. Es el mismo juego: comparten partida, racha y copia sin conexión. */
const RUTAS: Record<Idioma, string> = { es: '/', en: '/en/' };
export const idiomaDeLaRuta = (ruta: string): Idioma | null => (/^\/en(\/|$)/.test(ruta) ? 'en' : null);

/** Lo que se pone al compartir: quien la abra verá el juego en el mismo idioma. */
export const direccion = (): string => location.origin + (actual === 'es' ? '' : RUTAS[actual]);

export const idioma = (): Idioma => actual;
/** Los textos en el idioma actual. Se pide cada vez: puede haber cambiado. */
export const t = (): Textos => TEXTOS[actual];
export const enSuIdioma = (caso: Caso): Caso => (actual === 'en' ? traducirCaso(caso) : caso);

/** Español, salvo que el navegador pida inglés y no pida español ni otra lengua de España. */
export const idiomaDelNavegador = (pedidos: readonly string[]): Idioma => {
  const pide = (...cuales: string[]) => pedidos.some((p) => cuales.includes(p.toLowerCase().split('-')[0]!));
  return pide('en') && !pide('es', 'ca', 'gl', 'eu') ? 'en' : 'es';
};

export function ponerIdioma(nuevo: Idioma): void {
  actual = nuevo;
  if (typeof document === 'undefined') return;
  document.documentElement.lang = nuevo;
  document.title = t().titulo;
  // La barra de direcciones va con el idioma: así también sirve copiar el enlace de ahí.
  if ((idiomaDeLaRuta(location.pathname) ?? 'es') !== nuevo) {
    history.replaceState(history.state, '', RUTAS[nuevo] + location.search + location.hash);
  }
}

/** Se llama al arrancar: en /en/, inglés; si no, manda lo que se eligió la última vez. */
export const recordarIdioma = (): void =>
  ponerIdioma(idiomaDeLaRuta(location.pathname) ?? leerIdioma(almacenLocal()) ?? idiomaDelNavegador(navigator.languages));

/** El botón se rotula en el idioma al que lleva, que es el que entiende quien lo busca. */
export function crearCambioDeIdioma(alCambiar: () => void): HTMLElement {
  const otro = actual === 'es' ? 'en' : 'es';
  return el('button', {
    type: 'button', class: 'enlace idioma', lang: otro,
    click: () => {
      ponerIdioma(otro);
      guardarIdioma(almacenLocal(), otro);
      alCambiar();
      document.querySelector<HTMLElement>('.idioma')?.focus({ preventScroll: true });
    },
  }, otro === 'en' ? 'English' : 'Español');
}
