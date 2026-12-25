/** La pantalla de un caso: cuadrícula, pistas, fichas y acusación. La misma para el caso del día y los ensayos. */
import type { Caso } from '../logica/generador.ts';
import { crearCuadricula } from './cuadricula.ts';
import { el } from './dom.ts';
import { type Guardado, Cronometro } from './guardado.ts';
import { enSuIdioma, t } from './idioma.ts';
import { crearAcusacion, crearFichas, crearMarcas, crearPistas } from './paneles.ts';
import { Historial } from './partida.ts';

/** Una partida en marcha. No depende del idioma: la pantalla se puede volver a construir con ella. */
export interface Sesion {
  /** Siempre en español. */
  caso: Caso;
  guardado: Guardado;
  historial: Historial;
  crono: Cronometro;
}

export const crearSesion = (caso: Caso, guardado: Guardado): Sesion => ({
  caso, guardado,
  historial: new Historial(guardado.partida.tablero, guardado.partida.pasado),
  crono: new Cronometro(guardado.partida.tiempo, () => performance.now()),
});

export const fallosDe = ({ guardado }: Sesion): number => guardado.partida.fallidas.length;

export interface Mesa {
  nodo: HTMLElement;
  /** La enseña por donde se dejó. */
  mostrar: () => void;
  /** Hay que llamarlo antes de ocultarla. */
  recordarSitio: () => void;
}

interface Opciones {
  /** «Caso n.º 1», «Ensayo 1». */
  rotulo: string;
  /** El botón de la barra. En móviles bajos no hay barra y va al final de los paneles que se digan. */
  boton: { rotulo: string; largo?: string; en: readonly string[]; pulsar: () => void };
  /** Lo que se pierde al ver la solución. */
  avisoRendirse: () => string;
  /** Lo que se dice bajo la sentencia. */
  epilogo: () => Node[];
}

export function crearMesa({ caso: original, guardado, historial, crono }: Sesion, opciones: Opciones): Mesa {
  const caso = enSuIdioma(original);
  const textos = t();
  const { boton } = opciones;

  const marcas = crearMarcas(caso);
  marcas.pintar(historial.actual);

  const acusacion = crearAcusacion(caso, {
    marcas: marcas.nodo,
    fallos: () => guardado.partida.fallidas.length,
    fin: guardado.partida.fin,
    alFallar: (acusacion) => guardado.fallar(acusacion, crono.ms),
    alCerrar: (fin) => {
      crono.parar();
      guardado.guardar({ tiempo: crono.ms });
      guardado.cerrar(fin);
    },
    avisoRendirse: opciones.avisoRendirse,
    epilogo: opciones.epilogo,
  });

  const paneles = [
    { id: 'pistas', nombre: textos.mesa.pistas, contenido: crearPistas(caso, guardado.partida.tachadas, (tachadas) => guardado.guardar({ tachadas, tiempo: crono.ms })) },
    { id: 'fichas', nombre: textos.mesa.fichas, contenido: crearFichas(caso) },
    { id: 'acusar', nombre: textos.mesa.acusar, contenido: acusacion },
  ].map(({ id, nombre, contenido }) => ({
    id,
    /** Por dónde iba leyendo: al volver a la pestaña sigue ahí. */
    altura: 0,
    pestana: el('button', {
      type: 'button', role: 'tab', id: `pestana-${id}`, 'aria-controls': `panel-${id}`, click: () => abrir(id),
    }, nombre),
    panel: el('div', { role: 'tabpanel', id: `panel-${id}`, 'aria-labelledby': `pestana-${id}`, class: 'panel', hidden: true },
      contenido,
      // Solo se ve en móviles bajos, donde no cabe la barra que lleva este botón.
      boton.en.includes(id) && el('button', { type: 'button', class: 'discreto ayuda', click: boton.pulsar }, boton.largo ?? boton.rotulo)),
  }));

  const pestanas = el('div', { role: 'tablist', class: 'pestanas', 'aria-label': textos.mesa.secciones }, ...paneles.map((p) => p.pestana));
  const nodo = el('main', { class: 'mesa', hidden: true },
    el('header', { class: 'barra' },
      el('span', { class: 'marca-casa' }, 'Mano de Santo'),
      el('span', { class: 'numero-caso' }, opciones.rotulo),
      el('button', { type: 'button', class: 'enlace', click: boton.pulsar }, boton.rotulo)),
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
    if (!nodo.hidden) recordarSitio();
    nodo.dataset.vista = id;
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
  nodo.addEventListener('cerrado', () => {
    for (const p of paneles) if (!p.panel.hidden) queSeMueve(p.panel).scrollTop = 0;
  });

  return {
    nodo,
    recordarSitio,
    mostrar: () => {
      nodo.hidden = false;
      const vista = nodo.dataset.vista ?? (guardado.partida.fin ? 'acusar' : 'pistas');
      // Los paneles se ocultan antes de abrir para no pisar el sitio recordado.
      for (const p of paneles) p.panel.hidden = true;
      abrir(vista);
      paneles.find((p) => p.id === vista)!.pestana.focus({ preventScroll: true });
    },
  };
}

/**
 * El tiempo corre solo con el caso abierto y a la vista. Devuelve la función
 * que lo pone al día: hay que llamarla al enseñar u ocultar el caso.
 */
export function vigilarTiempo({ guardado, crono }: Sesion, abierto: () => boolean, signal?: AbortSignal): () => void {
  const apuntar = (): void => {
    crono.parar();
    if (!guardado.partida.fin) guardado.guardar({ tiempo: crono.ms });
  };
  const contar = (): void => {
    if (abierto() && !document.hidden && !guardado.partida.fin) crono.seguir();
    else apuntar();
  };
  const opciones = signal ? { signal } : {};
  document.addEventListener('visibilitychange', contar, opciones);
  window.addEventListener('pagehide', apuntar, opciones);
  window.addEventListener('pageshow', contar, opciones);
  return contar;
}
