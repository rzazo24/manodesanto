import { traducirReparto } from '../logica/ingles.ts';
import { mayuscula, nombreDe } from '../logica/lengua.ts';
import { pistaForense } from '../logica/pistas.ts';
import { type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, miembros } from '../logica/tipos.ts';
import { crearCuadricula } from './cuadricula.ts';
import { el } from './dom.ts';
import { idioma, t } from './idioma.ts';
import { CULPABLE, PASOS, REPARTO, SOLUCION, VENENO_CULPABLE, cumplido } from './tutorial-pasos.ts';

interface Opciones {
  /** Lo cierra en cualquier momento. */
  salir: () => void;
  /** Al llegar a la última pantalla, antes de salir. */
  alTerminar: () => void;
  /** Botón principal de la última pantalla. Si no hay, es «Terminar» y sale. */
  despues?: { rotulo: string; abrir: () => void } | undefined;
}

/** Tutorial guiado sobre la cuadrícula de verdad. */
export function crearTutorial({ salir, alTerminar, despues }: Opciones): HTMLElement {
  const textos = t().tutorial;
  const reparto = idioma() === 'en' ? traducirReparto(REPARTO) : REPARTO;
  const total = PASOS.length + 1;
  let actual = 0;

  const paso = el('p', { class: 'cuenta' });
  const panel = el('div', { class: 'panel leccion', tabindex: '-1' });
  const seguir = el('button', { type: 'button', class: 'principal', click: () => avanzar() }, textos.siguiente);
  const instruccion = el('p', {});
  const logro = el('p', { class: 'logro', role: 'status' });
  const error = el('p', { class: 'fallo', role: 'status' });
  const dejarlo = el('button', { type: 'button', class: 'discreto', hidden: true, click: salir }, textos.salir);
  const cuadricula = crearCuadricula(reparto, {
    alCambiar: comprobar,
    mandos: [paso, el('button', { type: 'button', click: salir }, textos.salir)],
  });

  function comprobar(): void {
    const p = PASOS[actual];
    if (!p || !cumplido(cuadricula.tablero(), p)) return;
    // Hecho: se cierra el paso para que un toque de más no lo estropee.
    cuadricula.iluminar([]);
    instruccion.hidden = true;
    logro.textContent = textos.pasos[actual]!.logro;
    seguir.disabled = false;
    panel.scrollTop = 0;
  }

  function avanzar(): void {
    actual++;
    pintar();
    panel.scrollTop = 0;
    panel.focus({ preventScroll: true });
  }

  function pintar(): void {
    paso.textContent = textos.paso(Math.min(actual + 1, total), total);
    logro.textContent = '';
    const p = PASOS[actual];
    const dice = textos.pasos[actual];
    if (!p || !dice) return acusar();
    seguir.disabled = true;
    instruccion.hidden = false;
    instruccion.textContent = dice.texto;
    cuadricula.iluminar(p.marcas);
    panel.replaceChildren(
      ...(dice.pista ? [el('p', { class: 'cita' }, el('b', {}, textos.pista), dice.pista)] : []),
      instruccion, logro);
  }

  /** Último paso: de los síntomas al veneno, y del veneno al culpable. */
  function acusar(): void {
    cuadricula.iluminar([]);
    seguir.hidden = true;
    // Los síntomas no necesitan la cuadrícula: a pantalla completa.
    raiz.dataset.vista = 'sintomas';
    dejarlo.hidden = false;
    const elegir = (cat: Categoria, buena: Entidad, pega: string, bien: () => void) =>
      el('div', { class: 'opciones' }, ...miembros(cat).map((e) => el('button', {
        type: 'button',
        click: () => {
          if (e === buena) return bien();
          error.textContent = pega;
          error.scrollIntoView({ block: 'nearest' });
        },
      }, mayuscula(nombreDe(reparto, e)))));
    const forense = el('p', { class: 'cita' }, el('b', {}, t().mesa.forense), pistaForense(reparto, 'sintomas', VENENO_CULPABLE).texto);

    const quien = () => {
      error.textContent = '';
      raiz.dataset.vista = 'pistas';
      dejarlo.hidden = true;
      panel.replaceChildren(forense,
        el('p', {}, textos.quien),
        elegir(SOSPECHOSO, CULPABLE, textos.otraPersona, final), error);
      panel.scrollTop = 0;
    };
    panel.replaceChildren(forense,
      el('p', {}, textos.sintomas),
      el('ul', { class: 'sintomario' }, ...reparto.venenos.map((v) =>
        el('li', {}, el('b', {}, `${mayuscula(v.nombre)}: `), v.sintomas.join(', ')))),
      el('p', {}, textos.queVeneno),
      elegir(VENENO, VENENO_CULPABLE, textos.otroVeneno, quien), error);
  }

  function final(): void {
    raiz.dataset.vista = 'final';
    const lugar = miembros(LUGAR).find((e) => SOLUCION[e] === CULPABLE)!;
    const titulo = el('h2', { tabindex: '-1' }, t().final.resuelto);
    panel.replaceChildren(
      el('div', { class: 'sentencia' }, titulo,
        el('p', {}, reparto.lengua.sentencia(nombreDe(reparto, CULPABLE), nombreDe(reparto, VENENO_CULPABLE), nombreDe(reparto, lugar)) + textos.remate)),
      el('h3', {}, textos.antesDeEjercer),
      el('ul', { class: 'consejos' },
        ...textos.consejos.map(([titulo, texto]) => el('li', {}, el('b', {}, titulo), texto))),
    );
    seguir.replaceWith(el('button', { type: 'button', class: 'principal', click: despues?.abrir ?? salir }, despues?.rotulo ?? textos.terminar));
    dejarlo.hidden = !despues;
    alTerminar();
    panel.scrollTop = 0;
    titulo.focus({ preventScroll: true });
  }

  const raiz = el('main', { class: 'mesa tutorial', 'data-vista': 'pistas', 'aria-label': textos.nombre },
    cuadricula.nodo, panel, el('div', { class: 'pie' }, seguir, dejarlo));
  pintar();
  return raiz;
}
