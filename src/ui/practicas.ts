/** Los ensayos y, desde el estreno, la pantalla de «Cómo se juega». */
import { ENSAYOS, crearEnsayo } from '../logica/ensayos.ts';
import { mayuscula } from '../logica/lengua.ts';
import { crearCompartir, resumen, textoCompartirEnsayo } from './compartir.ts';
import { el } from './dom.ts';
import { Guardado, almacenLocal, claveDeEnsayo, formatoTiempo } from './guardado.ts';
import { direccion, enSuIdioma, t } from './idioma.ts';
import { type Sesion, crearMesa, crearSesion, fallosDe, vigilarTiempo } from './mesa.ts';

interface Opciones {
  raiz: Element;
  /** Al salir, con lo que había en pantalla ya en su sitio. */
  volver: () => void;
  /** Si se da, es la pantalla de «Cómo se juega» y ofrece también el tutorial. */
  tutorial?: () => void;
}

/** Ocupa toda la pantalla y, al salir, deja lo que había. */
export function abrirPracticas({ raiz, volver, tutorial }: Opciones): void {
  const textos = t().ensayos;
  const fuera = [...raiz.childNodes];
  const sesiones = ENSAYOS.map((n) => {
    const caso = crearEnsayo(n);
    return crearSesion(caso, new Guardado(almacenLocal(), caso, claveDeEnsayo(n)));
  });
  const pendiente = (menos?: Sesion): Sesion | undefined => sesiones.find((s) => s !== menos && !s.guardado.partida.fin);
  const cerrar = (despues: () => void) => () => {
    raiz.replaceChildren(...fuera);
    despues();
  };

  function rotulo(s: Sesion): string {
    const { fin, tiempo } = s.guardado.partida;
    const nombre = textos.nombre(s.caso.numero);
    if (fin) return `${nombre}: ${fin === 'resuelto' ? textos.resuelto(formatoTiempo(tiempo)) : textos.sinResolver}`;
    return tiempo > 0 ? `${nombre}: ${textos.aMedias}` : nombre;
  }

  /** La del ensayo que toca, como en la portada del caso diario. */
  function esquela({ caso }: Sesion): HTMLElement {
    const { victima } = enSuIdioma(caso);
    return el('p', { class: 'reglas' }, `${textos.nombre(caso.numero)}. ${t().portada.haFallecido}`, el('b', {}, victima.nombre), '. ', victima.esquela);
  }

  function lista(): void {
    const titulo = el('h2', { tabindex: '-1' }, tutorial ? t().comoSeJuega : textos.titulo);
    const siguiente = tutorial ? undefined : pendiente();
    raiz.replaceChildren(el('main', { class: 'portada practicas' },
      el('section', { class: 'esquela espera' }, titulo, el('p', {}, tutorial ? textos.conTutorial : textos.queSon), siguiente && esquela(siguiente)),
      tutorial && el('button', { type: 'button', class: 'principal', click: cerrar(tutorial) }, t().portada.aprenderPrimero),
      ...sesiones.map((s) => el('button', {
        type: 'button', class: s === siguiente ? 'principal' : 'discreto', click: () => jugar(s),
      }, rotulo(s))),
      el('button', { type: 'button', class: 'enlace', click: cerrar(volver) }, textos.volver)));
    document.scrollingElement!.scrollTop = 0;
    titulo.focus({ preventScroll: true });
  }

  function jugar(s: Sesion): void {
    const oyentes = new AbortController();
    /** Se va a otra pantalla: antes, el reloj de este ensayo se para y se apunta. */
    const irse = (a: () => void) => () => {
      mesa.nodo.remove();
      contar();
      oyentes.abort();
      a();
    };
    const mesa = crearMesa(s, {
      rotulo: textos.nombre(s.caso.numero),
      // Sin barra no habría otra forma de salir: el botón va en los tres paneles.
      boton: { rotulo: textos.salir, largo: textos.salirLargo, en: ['pistas', 'fichas', 'acusar'], pulsar: irse(lista) },
      avisoRendirse: () => textos.avisoRendirse,
      epilogo: () => {
        const { fin, tiempo } = s.guardado.partida;
        const otro = pendiente(s);
        return [
          el('p', {}, fin === 'resuelto' ? `${mayuscula(resumen(tiempo, fallosDe(s)))}.` : textos.rendido),
          ...(fin === 'resuelto' ? [crearCompartir(textoCompartirEnsayo(s.caso.numero, tiempo, direccion()))] : []),
          otro
            ? el('button', { type: 'button', class: 'discreto', click: irse(() => jugar(otro)) }, textos.abrir(otro.caso.numero))
            : el('p', {}, textos.ultimo),
        ];
      },
    });
    const contar = vigilarTiempo(s, () => mesa.nodo.isConnected, oyentes.signal);
    raiz.replaceChildren(mesa.nodo);
    document.scrollingElement!.scrollTop = 0;
    mesa.mostrar();
    contar();
  }

  lista();
}
