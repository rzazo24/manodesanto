import { mayuscula, nombreDe, pistaForense } from '../logica/pistas.ts';
import { type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, miembros } from '../logica/tipos.ts';
import { crearCuadricula } from './cuadricula.ts';
import { el } from './dom.ts';
import { CULPABLE, PASOS, REPARTO, SOLUCION, VENENO_CULPABLE, cumplido } from './tutorial-pasos.ts';

/** Tutorial guiado sobre la cuadrícula de verdad. `salir` lo cierra en cualquier momento. */
export function crearTutorial(salir: () => void): HTMLElement {
  const total = PASOS.length + 1;
  let actual = 0;

  const paso = el('p', { class: 'cuenta' });
  const panel = el('div', { class: 'panel leccion', tabindex: '-1' });
  const seguir = el('button', { type: 'button', class: 'principal', click: () => avanzar() }, 'Siguiente');
  const instruccion = el('p', {});
  const logro = el('p', { class: 'logro', role: 'status' });
  const error = el('p', { class: 'fallo', role: 'status' });
  const dejarlo = el('button', { type: 'button', class: 'discreto', hidden: true, click: salir }, 'Salir');
  const cuadricula = crearCuadricula(REPARTO, {
    alCambiar: comprobar,
    mandos: [paso, el('button', { type: 'button', click: salir }, 'Salir')],
  });

  function comprobar(): void {
    const p = PASOS[actual];
    if (!p || !cumplido(cuadricula.tablero(), p)) return;
    // Hecho: se cierra el paso para que un toque de más no lo estropee.
    cuadricula.iluminar([]);
    instruccion.hidden = true;
    logro.textContent = p.logro;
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
    paso.textContent = `Paso ${Math.min(actual + 1, total)} de ${total}`;
    logro.textContent = '';
    const p = PASOS[actual];
    if (!p) return acusar();
    seguir.disabled = true;
    instruccion.hidden = false;
    instruccion.textContent = p.texto;
    cuadricula.iluminar(p.marcas);
    panel.replaceChildren(
      ...(p.pista ? [el('p', { class: 'cita' }, el('b', {}, 'Pista. '), p.pista.texto)] : []),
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
      }, mayuscula(nombreDe(REPARTO, e)))));
    const forense = el('p', { class: 'cita' }, el('b', {}, 'Informe forense. '), pistaForense(REPARTO, 'sintomas', VENENO_CULPABLE).texto);

    const quien = () => {
      error.textContent = '';
      raiz.dataset.vista = 'pistas';
      dejarlo.hidden = true;
      panel.replaceChildren(forense,
        el('p', {}, 'Es la belladona. Mire la cuadrícula: ¿quién la llevaba?'),
        elegir(SOSPECHOSO, CULPABLE, 'Busque el ✓ en la columna de la belladona.', final), error);
      panel.scrollTop = 0;
    };
    panel.replaceChildren(forense,
      el('p', {}, 'La última pista señala el veneno por sus síntomas; otros días dirá dónde murió la víctima. Los síntomas están en las fichas:'),
      el('ul', { class: 'sintomario' }, ...REPARTO.venenos.map((v) =>
        el('li', {}, el('b', {}, `${mayuscula(v.nombre)}: `), v.sintomas.join(', ')))),
      el('p', {}, '¿Qué veneno fue?'),
      elegir(VENENO, VENENO_CULPABLE, 'Esos síntomas no cuadran. Compárelos con el informe.', quien), error);
  }

  function final(): void {
    raiz.dataset.vista = 'final';
    const lugar = miembros(LUGAR).find((e) => SOLUCION[e] === CULPABLE)!;
    const titulo = el('h2', { tabindex: '-1' }, 'Caso resuelto');
    panel.replaceChildren(
      el('div', { class: 'sentencia' }, titulo,
        el('p', {}, `${mayuscula(nombreDe(REPARTO, CULPABLE))}, con ${nombreDe(REPARTO, VENENO_CULPABLE)}, en ${nombreDe(REPARTO, lugar)}. Cuarto marido no habrá.`)),
      el('h3', {}, 'Antes de ejercer'),
      el('ul', { class: 'consejos' },
        el('li', {}, el('b', {}, 'Nunca hay que adivinar. '), 'Todas las pistas son ciertas y siempre bastan.'),
        el('li', {}, el('b', {}, '«Una de dos». '), 'Se cumple una opción y solo una. Cuando descarte la primera, la segunda es ✓, y al revés.'),
        el('li', {}, el('b', {}, '«Tres personas distintas». '), 'Ninguna coincide con otra: son tres ✗ de una vez.'),
        el('li', {}, el('b', {}, 'Luto, anteojos, mano zurda, polvo, luz natural. '), 'Cuando una pista hable de esto, mire las fichas.'),
        el('li', {}, el('b', {}, 'Deshacer '), 'devuelve cualquier descuido, incluido un «Borrar todo».')),
    );
    seguir.replaceWith(el('button', { type: 'button', class: 'principal', click: salir }, 'Terminar'));
    panel.scrollTop = 0;
    titulo.focus({ preventScroll: true });
  }

  const raiz = el('main', { class: 'mesa tutorial', 'data-vista': 'pistas', 'aria-label': 'Tutorial' },
    cuadricula.nodo, panel, el('div', { class: 'pie' }, seguir, dejarlo));
  pintar();
  return raiz;
}
