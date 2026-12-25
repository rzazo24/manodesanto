import { type Reparto, mayuscula, nombreDe } from '../logica/pistas.ts';
import { describirHecho } from '../logica/texto.ts';
import { type Entidad, LUGAR, SOSPECHOSO, VENENO, miembros } from '../logica/tipos.ts';
import { dibujo, el } from './dom.ts';
import { type Tablero, Historial, marcaEn, tachadaPor, tocar } from './partida.ts';

const EQUIS = ['M7 8 C12 13 18 18 25 25', 'M25 7 C19 13 13 18 7 25'];
const VISTO = ['M6 17 C9 19 11 22 13 26 C16 18 20 11 27 6'];

const sinArticulo = (n: string): string => mayuscula(n.replace(/^(el|la) /, ''));

export interface Cuadricula {
  nodo: HTMLElement;
  tablero: () => Tablero;
  /** Resalta unas casillas y bloquea las demás. Para el tutorial. */
  iluminar: (cuales: readonly { a: Entidad; b: Entidad }[]) => void;
}

/** Cuadrícula en L: sospechosos y lugares en filas, venenos y lugares en columnas. */
export function crearCuadricula(
  caso: Reparto,
  { alCambiar, mandos, historial = new Historial() }: {
    alCambiar?: () => void;
    mandos?: HTMLElement[];
    /** Partida de la que se parte; la cuadrícula la va actualizando. */
    historial?: Historial;
  } = {},
): Cuadricula {
  const filas = [...miembros(SOSPECHOSO), ...miembros(LUGAR)];
  const columnas = [...miembros(VENENO), ...miembros(LUGAR)];
  const casillas: { a: Entidad; b: Entidad; boton: HTMLButtonElement }[] = [];

  const aviso = el('p', { class: 'aviso', role: 'status' });
  const deshacer = el('button', { type: 'button', click: () => { historial.deshacer(); pintar(); alCambiar?.(); } }, 'Deshacer');
  const borrar = el('button', { type: 'button', click: () => { historial.borrar(); pintar(); alCambiar?.(); } }, 'Borrar todo');

  let reloj = 0;
  function avisar(texto: string): void {
    clearTimeout(reloj);
    aviso.textContent = texto;
    if (texto) reloj = window.setTimeout(() => avisar(''), 4000);
  }

  function pintar(): void {
    avisar('');
    for (const { a, b, boton } of casillas) {
      const marca = marcaEn(historial.actual, a, b);
      const heredada = !marca && tachadaPor(historial.actual, a, b) !== undefined;
      const estado = marca ?? (heredada ? 'heredada' : 'vacia');
      if (boton.dataset.estado === estado) continue;
      boton.dataset.estado = estado;
      boton.replaceChildren(...(estado === 'vacia' ? [] : [dibujo('marca', '0 0 32 32', ...(marca === 'si' ? VISTO : EQUIS))]));
      const leido = { vacia: 'vacía', no: 'no', si: 'sí', heredada: 'no, descartada por un sí' }[estado];
      boton.setAttribute('aria-label', `${nombreDe(caso, a)}, ${nombreDe(caso, b)}: ${leido}`);
    }
    deshacer.disabled = !historial.sePuedeDeshacer;
    borrar.disabled = Object.keys(historial.actual).length === 0;
  }

  function alTocar(a: Entidad, b: Entidad): void {
    const antes = historial.actual;
    historial.poner(tocar(antes, a, b));
    pintar();
    const culpa = tachadaPor(antes, a, b);
    if (historial.actual === antes && culpa) {
      const [x, y] = culpa;
      avisar(`Descartada: ya ha marcado que ${describirHecho(caso, { a: x, b: y, valor: true })}.`);
    }
    if (historial.actual !== antes) alCambiar?.();
  }

  const tabla = el('div', { class: 'cuadricula', role: 'group', 'aria-label': 'Cuadrícula de deducción' },
    el('span', { class: 'grupo grupo-v' }, 'Venenos'),
    el('span', { class: 'grupo grupo-l' }, 'Lugares'),
    ...columnas.map((c, i) => el('span', { class: 'columna', style: `grid-column:${i + 2}` },
      el('span', {}, sinArticulo(nombreDe(caso, c))))),
  );
  filas.forEach((a, f) => {
    const nombre = f < 3 ? mayuscula(nombreDe(caso, a)) : sinArticulo(nombreDe(caso, a));
    tabla.append(el('span', { class: 'fila', style: `grid-row:${f + 3}` }, nombre));
    columnas.forEach((b, c) => {
      if (f >= 3 && c >= 3) return;
      const boton = el('button', {
        type: 'button',
        class: ['casilla', c % 3 === 0 && 'izquierda', c % 3 === 2 && 'derecha', f % 3 === 0 && 'arriba', f % 3 === 2 && 'abajo'].filter(Boolean).join(' '),
        style: `grid-area:${f + 3}/${c + 2}`, click: () => alTocar(a, b),
      });
      casillas.push({ a, b, boton });
      tabla.append(boton);
    });
  });
  tabla.append(el('div', { class: 'mandos' }, ...(mandos ?? [deshacer, borrar])));
  pintar();
  return {
    nodo: el('section', { class: 'hoja', 'aria-label': 'Cuadrícula' }, tabla, aviso),
    tablero: () => historial.actual,
    iluminar: (cuales) => {
      for (const { a, b, boton } of casillas) {
        const activa = cuales.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
        boton.disabled = !activa;
        boton.classList.toggle('iluminada', activa);
      }
    },
  };
}
