import type { Caso } from '../logica/generador.ts';
import { mayuscula, nombreDe } from '../logica/pistas.ts';
import { explicar, explicarForense, solucionPorSospechoso } from '../logica/texto.ts';
import { type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, miembros } from '../logica/tipos.ts';
import { dibujo, el } from './dom.ts';

export function crearPistas(caso: Caso): HTMLElement {
  const pista = (texto: string, i: number, forense = false) => {
    const boton = el('button', {
      type: 'button', class: 'pista', 'aria-pressed': 'false',
      click: () => boton.setAttribute('aria-pressed', String(boton.getAttribute('aria-pressed') !== 'true')),
    }, el('span', { class: 'numero' }, String(i + 1)), el('span', { class: 'texto' }, forense && el('b', {}, 'Informe forense. '), texto));
    return el('li', {}, boton);
  };
  return el('ol', { class: 'pistas' },
    ...caso.pistas.map((p, i) => pista(p.texto, i)),
    pista(caso.forense.texto, caso.pistas.length, true),
  );
}

const FRASCO = ['M11 2h10v4h-1.500v6l6.500 6v18h-20v-18l6.500-6v-6h-1.500z', 'M9 22h14v9h-14z'];
const PAPELILLO = ['M4 12l12-7 12 7v20h-24z', 'M4 12l12 10 12-10', 'M9 27h14'];

export function crearFichas(caso: Caso, aprender: () => void): HTMLElement {
  const grupo = (titulo: string, ...fichas: HTMLElement[]) =>
    el('section', { class: 'grupo-fichas' }, el('h3', {}, titulo), ...fichas);
  const senas = (...lista: (string | false)[]) =>
    el('ul', { class: 'senas' }, ...lista.map((s) => s && el('li', {}, s)));

  return el('div', {},
    grupo('Venenos', ...caso.venenos.map((v) => el('article', { class: 'ficha veneno' },
      dibujo('envase', '0 0 32 38', ...(v.enPolvo ? PAPELILLO : FRASCO)),
      el('div', {},
        el('div', { class: 'cabeza' }, el('h4', {}, mayuscula(v.nombre)), senas(v.enPolvo ? 'En polvo' : 'Líquido')),
        el('p', { class: 'sintomas' }, el('b', {}, 'Síntomas: '), `${v.sintomas[0]}, ${v.sintomas[1]} y ${v.sintomas[2]}.`),
        el('p', { class: 'comentario' }, v.ficha))))),
    grupo('Sospechosos', ...caso.sospechosos.map((s) => el('article', { class: 'ficha' },
      el('div', {},
        el('div', { class: 'cabeza' }, el('h4', {}, mayuscula(s.nombre)), senas(s.anteojos && 'Gasta anteojos', s.luto && 'Viste de luto', s.zurdera ? 'Mano zurda' : 'Mano diestra')),
        el('p', { class: 'comentario' }, s.ficha))))),
    grupo('Lugares', ...caso.lugares.map((l) => el('article', { class: 'ficha' },
      el('div', {},
        el('div', { class: 'cabeza' }, el('h4', {}, mayuscula(l.nombre)), senas(l.luzNatural ? 'Con luz natural' : 'Sin luz natural')),
        el('p', { class: 'comentario' }, l.ficha))))),
    grupo('La víctima', el('article', { class: 'ficha' },
      el('div', {},
        el('h4', {}, mayuscula(caso.victima.nombre)),
        el('p', { class: 'comentario' }, caso.victima.esquela)))),
    // Solo se ve en móviles bajos, donde no cabe la barra que lleva este botón.
    el('button', { type: 'button', class: 'discreto ayuda', click: aprender }, 'Cómo se juega'),
  );
}

const NEGATIVAS = [
  'El juez bosteza. Algo de la acusación no encaja.',
  'El juez pide pruebas, no corazonadas. Algo sigue sin encajar.',
  'El juez mira el reloj. Repase las pistas: algo falla.',
];

export function crearAcusacion(caso: Caso): HTMLElement {
  const raiz = el('div', {});
  const verdadera = [SOSPECHOSO, VENENO, LUGAR].map((c) =>
    miembros(c as Categoria).find((e) => caso.solucion[e] === caso.culpable)!);
  let fallos = 0;

  const eleccion = (titulo: string, nombre: string, cat: Categoria) => el('fieldset', {},
    el('legend', {}, titulo),
    el('div', { class: 'opciones' }, ...miembros(cat).map((e: Entidad) => el('label', {},
      el('input', { type: 'radio', name: nombre, value: String(e) }),
      el('span', {}, mayuscula(nombreDe(caso, e)))))));

  const veredicto = el('p', { class: 'veredicto', role: 'status' });
  const rendirse = el('button', { type: 'button', class: 'discreto', hidden: true, click: () => cerrar(false) }, 'Ver la solución');

  const formulario = el('form', {
    submit: (ev) => {
      ev.preventDefault();
      const datos = new FormData(formulario);
      const elegido = ['quien', 'veneno', 'lugar'].map((n) => datos.get(n));
      if (elegido.includes(null)) {
        veredicto.textContent = 'Falta elegir. Una acusación lleva persona, veneno y lugar.';
        return;
      }
      if (elegido.every((x, i) => Number(x) === verdadera[i])) return cerrar(true);
      veredicto.textContent = NEGATIVAS[fallos++ % NEGATIVAS.length]!;
      rendirse.hidden = false;
    },
    change: () => { veredicto.textContent = ''; },
  },
    eleccion('¿Quién fue?', 'quien', SOSPECHOSO),
    eleccion('¿Con qué veneno?', 'veneno', VENENO),
    eleccion('¿Dónde?', 'lugar', LUGAR),
    veredicto,
    el('button', { type: 'submit', class: 'principal' }, 'Acusar'),
    rendirse,
  );

  function cerrar(acierto: boolean): void {
    const [quien, veneno, lugar] = verdadera.map((e) => nombreDe(caso, e)) as [string, string, string];
    const titulo = el('h2', { tabindex: '-1' }, acierto ? 'Caso resuelto' : 'La solución');
    raiz.replaceChildren(
      el('div', { class: 'sentencia' },
        titulo,
        el('p', {}, `${mayuscula(quien)}, con ${veneno}, en ${lugar}.`)),
      el('h3', {}, 'Cómo se deduce'),
      el('ol', { class: 'pasos' },
        ...explicar(caso, caso.pasos).map((p) => el('li', { class: p.startsWith('✓') ? 'si' : 'no' }, p.slice(2))),
        el('li', { class: 'forense' }, explicarForense(caso))),
      el('h3', {}, 'Los tres, en su sitio'),
      el('ul', { class: 'reparto' }, ...solucionPorSospechoso(caso).map((s) => el('li', {}, el('b', {}, mayuscula(s.nombre)), ` ${s.veneno}, ${s.lugar}`))),
    );
    raiz.dispatchEvent(new CustomEvent('cerrado', { bubbles: true }));
    titulo.focus({ preventScroll: true });
  }

  raiz.append(formulario);
  return raiz;
}
