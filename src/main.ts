import './estilos.css';
import { FECHA_CASO_1, fechaMadrid } from './logica/fecha.ts';
import { generarCaso } from './logica/generador.ts';
import { crearCuadricula } from './ui/cuadricula.ts';
import { el } from './ui/dom.ts';
import { crearAcusacion, crearFichas, crearPistas } from './ui/paneles.ts';

// Hasta el estreno se juega siempre el caso #1.
const hoy = fechaMadrid(new Date());
const caso = generarCaso(hoy < FECHA_CASO_1 ? FECHA_CASO_1 : hoy);

const paneles = [
  { id: 'pistas', nombre: 'Pistas', contenido: crearPistas(caso) },
  { id: 'fichas', nombre: 'Fichas', contenido: crearFichas(caso) },
  { id: 'acusar', nombre: 'Acusar', contenido: crearAcusacion(caso) },
].map(({ id, nombre, contenido }) => ({
  id,
  /** Por dónde iba leyendo: al volver a la pestaña sigue ahí. */
  altura: 0,
  pestana: el('button', {
    type: 'button', role: 'tab', id: `pestana-${id}`, 'aria-controls': `panel-${id}`, click: () => abrir(id),
  }, nombre),
  panel: el('div', { role: 'tabpanel', id: `panel-${id}`, 'aria-labelledby': `pestana-${id}`, class: 'panel', hidden: true }, contenido),
}));

const pestanas = el('div', { role: 'tablist', class: 'pestanas', 'aria-label': 'Secciones del caso' }, ...paneles.map((p) => p.pestana));
const mesa = el('main', { class: 'mesa', hidden: true },
  el('header', { class: 'barra' }, el('span', { class: 'marca-casa' }, 'Mano de Santo'), el('span', {}, `Caso n.º ${caso.numero}`)),
  crearCuadricula(caso),
  ...paneles.map((p) => p.panel),
  pestanas,
);

/** Lo que se desplaza: el panel o, con el móvil tumbado, la página entera. */
const queSeMueve = (panel: HTMLElement): Element =>
  (getComputedStyle(panel).overflowY === 'visible' ? document.scrollingElement! : panel);

function abrir(id: string): void {
  for (const p of paneles) if (!p.panel.hidden) p.altura = queSeMueve(p.panel).scrollTop;
  mesa.dataset.vista = id;
  for (const p of paneles) {
    const activo = p.id === id;
    p.pestana.setAttribute('aria-selected', String(activo));
    p.pestana.tabIndex = activo ? 0 : -1;
    p.panel.hidden = !activo;
  }
  for (const p of paneles) if (p.id === id) queSeMueve(p.panel).scrollTop = p.altura;
}

pestanas.addEventListener('keydown', (ev) => {
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
  if (!paso) return;
  const i = paneles.findIndex((p) => !p.panel.hidden);
  const nuevo = paneles[(i + paso + paneles.length) % paneles.length]!;
  abrir(nuevo.id);
  nuevo.pestana.focus();
});
mesa.addEventListener('cerrado', () => {
  for (const p of paneles) if (!p.panel.hidden) queSeMueve(p.panel).scrollTop = 0;
});

const portada = el('main', { class: 'portada' },
  el('header', { class: 'etiqueta' },
    el('h1', {}, 'Mano de Santo'),
    el('p', { class: 'lema' }, 'Agítese antes de matar'),
    el('p', { class: 'casa' }, `Botica de Madrid, 1890. Caso n.º ${caso.numero}`)),
  el('section', { class: 'esquela' },
    el('p', {}, 'Ha fallecido ', el('b', {}, caso.victima.nombre), '. ', caso.victima.esquela),
    el('p', { class: 'reglas' }, 'Cada sospechoso llevaba un veneno distinto y estaba en un lugar distinto. Averigüe quién fue, con qué y dónde.'),
    el('p', { class: 'reglas' }, 'Todas las pistas son ciertas. Toque una para tacharla cuando ya no le sirva.')),
  el('button', {
    type: 'button', class: 'principal',
    click: () => {
      portada.remove();
      mesa.hidden = false;
      abrir('pistas');
      paneles[0]!.pestana.focus({ preventScroll: true });
    },
  }, 'Abrir el caso'),
);

document.querySelector('#juego')!.append(portada, mesa);
