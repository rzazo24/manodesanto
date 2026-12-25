/** El caso del día. Se carga solo a partir del estreno (ver main.ts). */
import { numeroDeCaso } from './logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from './logica/generador.ts';
import { mayuscula } from './logica/pistas.ts';
import { crearCompartir, resumen, textoCompartir } from './ui/compartir.ts';
import { crearCuadricula } from './ui/cuadricula.ts';
import { el } from './ui/dom.ts';
import { CLAVE, Cronometro, Guardado, rachaVigente } from './ui/guardado.ts';
import { fechaDeHoy, pruebas } from './ui/hoy.ts';
import { crearInstalar } from './ui/instalar.ts';
import { crearAcusacion, crearFichas, crearMarcas, crearPistas } from './ui/paneles.ts';
import { Historial } from './ui/partida.ts';
import { crearTutorial } from './ui/tutorial.ts';

function almacen(): Storage | null {
  try {
    if (pruebas?.has('cero')) localStorage.removeItem(CLAVE);
    return localStorage;
  } catch {
    return null;
  }
}

// La compilación falla si falta la semilla (vite.config.ts); la de prueba es para desarrollo.
const caso = generarCaso(fechaDeHoy(), import.meta.env.VITE_SEMILLA || SEMILLA_DE_PRUEBA);
const guardado = new Guardado(almacen(), caso);
const historial = new Historial(guardado.partida.tablero, guardado.partida.pasado);
const crono = new Cronometro(guardado.partida.tiempo, () => performance.now());

const dias = (n: number): string => (n === 1 ? '1 día' : `${n} días`);
const racha = (): number => rachaVigente(guardado.racha, caso.numero);
const hayCasoNuevo = (): boolean => numeroDeCaso(fechaDeHoy()) > caso.numero;

const marcas = crearMarcas(caso);
marcas.pintar(historial.actual);

const acusacion = crearAcusacion(caso, {
  marcas: marcas.nodo,
  fallos: guardado.partida.fallos,
  fin: guardado.partida.fin,
  alFallar: () => guardado.guardar({ fallos: guardado.partida.fallos + 1, tiempo: crono.ms }),
  alCerrar: (fin) => {
    crono.parar();
    guardado.guardar({ tiempo: crono.ms });
    guardado.cerrar(fin);
  },
  avisoRendirse: () => (racha() > 0
    ? `Si ve la solución, pierde su racha de ${dias(racha())}. Fallar, en cambio, no cuesta nada.`
    : 'Si ve la solución, el caso no contará para la racha. Fallar, en cambio, no cuesta nada.'),
  epilogo: () => [
    el('p', {}, guardado.partida.fin === 'resuelto'
      ? `${mayuscula(resumen(guardado.partida.tiempo, guardado.partida.fallos))}. ${textoRacha()}`
      : 'Hoy la racha se queda a cero. Mañana habrá otro muerto y otra oportunidad.'),
    ...(guardado.partida.fin === 'resuelto' ? [crearCompartir(textoCompartir(caso.numero, guardado.partida.tiempo, guardado.partida.fallos, location.origin))] : []),
    hayCasoNuevo()
      ? el('button', { type: 'button', class: 'discreto', click: () => location.reload() }, 'Ya hay caso nuevo: abrirlo')
      : el('p', {}, 'El próximo caso llega a medianoche, hora de Madrid.'),
  ],
});

function textoRacha(): string {
  const { mejor } = guardado.racha;
  if (racha() === 0) return mejor > 0 ? `Su mejor racha: ${dias(mejor)}.` : '';
  return `Racha: ${dias(racha())}.${mejor > racha() ? ` La mejor, ${dias(mejor)}.` : ''}`;
}

const paneles = [
  { id: 'pistas', nombre: 'Pistas', contenido: crearPistas(caso, guardado.partida.tachadas, (tachadas) => guardado.guardar({ tachadas, tiempo: crono.ms })) },
  { id: 'fichas', nombre: 'Fichas', contenido: crearFichas(caso, () => aprender(mesa)) },
  { id: 'acusar', nombre: 'Acusar', contenido: acusacion },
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
  el('header', { class: 'barra' },
    el('span', { class: 'marca-casa' }, 'Mano de Santo'),
    el('span', { class: 'numero-caso' }, `Caso n.º ${caso.numero}`),
    el('button', { type: 'button', class: 'enlace', click: () => aprender(mesa) }, 'Cómo se juega')),
  crearCuadricula(caso, {
    historial,
    alCambiar: () => {
      marcas.pintar(historial.actual);
      guardado.guardar({ tablero: historial.actual, pasado: historial.pasado, tiempo: crono.ms });
    },
  }).nodo,
  ...paneles.map((p) => p.panel),
  pestanas,
);

/** Lo que se desplaza: el panel o, con el móvil tumbado, la página entera. */
const queSeMueve = (panel: HTMLElement): Element =>
  (getComputedStyle(panel).overflowY === 'visible' ? document.scrollingElement! : panel);

function recordarSitio(): void {
  for (const p of paneles) if (!p.panel.hidden) p.altura = queSeMueve(p.panel).scrollTop;
}

function abrir(id: string): void {
  if (!mesa.hidden) recordarSitio();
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

const estado = el('p', { class: 'estado' });
const entrar = el('button', { type: 'button', class: 'principal', click: () => irA(mesa) });

function pintarPortada(): void {
  const { fin, tiempo, tablero, tachadas, fallos } = guardado.partida;
  const empezado = tiempo > 0 || fallos > 0 || tachadas.length > 0 || Object.keys(tablero).length > 0;
  entrar.textContent = fin ? 'Repasar el caso' : empezado ? 'Seguir con el caso' : 'Abrir el caso';
  estado.textContent = [
    fin === 'resuelto' && `${mayuscula(resumen(tiempo, fallos))}.`,
    fin === 'rendido' && 'Caso cerrado sin resolver.',
    textoRacha(),
    fin && 'El próximo, a medianoche.',
    !guardado.funciona && 'Este navegador no deja guardar: si cierra la página, se pierde la partida.',
  ].filter(Boolean).join(' ');
}

const portada = el('main', { class: 'portada' },
  el('header', { class: 'etiqueta' },
    el('h1', {}, 'Mano de Santo'),
    el('p', { class: 'lema' }, 'Agítese antes de matar'),
    el('p', { class: 'casa' }, `Botica de Madrid, 1890. Caso n.º ${caso.numero}`)),
  el('section', { class: 'esquela' },
    el('p', {}, 'Ha fallecido ', el('b', {}, caso.victima.nombre), '. ', caso.victima.esquela),
    el('p', { class: 'reglas' }, 'Cada sospechoso llevaba un veneno distinto y estaba en un lugar distinto. Averigüe quién fue, con qué y dónde.'),
    el('p', { class: 'reglas' }, 'Todas las pistas son ciertas. Toque una para tacharla cuando ya no le sirva.')),
  estado, entrar,
  el('button', { type: 'button', class: 'discreto', click: () => aprender(portada) }, 'Aprender a jugar'),
  crearInstalar(),
);

const juego = document.querySelector('#juego')!;

function irA(pantalla: HTMLElement): void {
  if (!mesa.hidden) recordarSitio();
  for (const p of [portada, mesa]) p.hidden = p !== pantalla;
  if (pantalla !== mesa) return pintarPortada();
  contarTiempo();
  const vista = mesa.dataset.vista ?? (guardado.partida.fin ? 'acusar' : 'pistas');
  // Los paneles se ocultan antes de abrir para no pisar el sitio recordado.
  for (const p of paneles) p.panel.hidden = true;
  abrir(vista);
  paneles.find((p) => p.id === vista)!.pestana.focus({ preventScroll: true });
}

/** Abre el tutorial y, al salir, vuelve a donde se estaba con todo como estaba. */
function aprender(desde: HTMLElement): void {
  if (!mesa.hidden) recordarSitio();
  const tutorial = crearTutorial(() => {
    tutorial.remove();
    irA(desde);
  });
  portada.hidden = mesa.hidden = true;
  contarTiempo();
  juego.append(tutorial);
  document.scrollingElement!.scrollTop = 0;
}

/** El tiempo corre solo con el caso abierto y a la vista. */
function contarTiempo(): void {
  if (!mesa.hidden && !document.hidden && !guardado.partida.fin) return crono.seguir();
  crono.parar();
  if (!guardado.partida.fin) guardado.guardar({ tiempo: crono.ms });
}

document.addEventListener('visibilitychange', () => {
  // Al volver otro día: si no hay nada a medias, se abre el caso nuevo.
  if (!document.hidden && hayCasoNuevo() && (guardado.partida.fin || crono.ms === 0)) return location.reload();
  contarTiempo();
});
window.addEventListener('pagehide', () => { crono.parar(); if (!guardado.partida.fin) guardado.guardar({ tiempo: crono.ms }); });
window.addEventListener('pageshow', contarTiempo);

pintarPortada();
juego.append(portada, mesa);
