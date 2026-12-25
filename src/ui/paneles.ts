import type { Caso } from '../logica/generador.ts';
import { mayuscula, nombreDe } from '../logica/pistas.ts';
import { explicar, explicarForense, solucionPorSospechoso } from '../logica/texto.ts';
import { type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, miembros } from '../logica/tipos.ts';
import { dibujo, el } from './dom.ts';
import type { Fin } from './guardado.ts';
import { type Tablero, vistos } from './partida.ts';

export function crearPistas(
  caso: Caso, tachadas: readonly number[], alTachar: (tachadas: number[]) => void,
): HTMLElement {
  const marcadas = new Set(tachadas);
  const pista = (texto: string, i: number, forense = false) => {
    const boton = el('button', {
      type: 'button', class: 'pista', 'aria-pressed': String(marcadas.has(i)),
      click: () => {
        if (!marcadas.delete(i)) marcadas.add(i);
        boton.setAttribute('aria-pressed', String(marcadas.has(i)));
        alTachar([...marcadas].sort());
      },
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

/** Lo que se contesta a una acusación fallida; `fallos` ya cuenta esta, si es nueva. */
export const respuestaDelJuez = (nueva: boolean, fallos: number): string =>
  (nueva ? NEGATIVAS[(fallos - 1) % NEGATIVAS.length]! : 'Eso ya se lo dijo al juez.');

/** Los ✓ de la cuadrícula, a mano al acusar: en el móvil no caben los dos. */
export function crearMarcas(caso: Caso): { nodo: HTMLElement; pintar: (t: Tablero) => void } {
  const nodo = el('section', { class: 'marcas', 'aria-label': 'Sus ✓' });
  return {
    nodo,
    pintar: (t) => {
      const lineas = vistos(t);
      nodo.replaceChildren(
        el('h3', {}, 'Sus ✓'),
        lineas.length === 0
          ? el('p', {}, 'Aún no ha puesto ninguno en la cuadrícula.')
          : el('ul', { class: 'reparto' }, ...lineas.map(({ de, con }) =>
            el('li', {}, el('b', {}, mayuscula(nombreDe(caso, de))), ` ${con.map((e) => nombreDe(caso, e)).join(', ')}`))),
      );
    },
  };
}

export interface Juicio {
  /** Lo que el jugador ya sabe; va encima de las preguntas. */
  marcas: HTMLElement;
  /** Acusaciones fallidas hasta ahora, sin contar las repetidas. */
  fallos: () => number;
  /** Si el caso ya estaba cerrado, cómo acabó. */
  fin: Fin | null;
  /** Devuelve false si esa acusación ya había fallado. */
  alFallar: (acusacion: Entidad[]) => boolean;
  alCerrar: (fin: Fin) => void;
  /** Lo que se pierde al ver la solución. */
  avisoRendirse: () => string;
  /** Lo que se dice bajo la sentencia: tiempo, racha… */
  epilogo: () => Node[];
}

export function crearAcusacion(caso: Caso, juicio: Juicio): HTMLElement {
  const raiz = el('div', {});
  const verdadera = [SOSPECHOSO, VENENO, LUGAR].map((c) =>
    miembros(c as Categoria).find((e) => caso.solucion[e] === caso.culpable)!);

  const eleccion = (titulo: string, nombre: string, cat: Categoria) => el('fieldset', {},
    el('legend', {}, titulo),
    el('div', { class: 'opciones' }, ...miembros(cat).map((e: Entidad) => el('label', {},
      el('input', { type: 'radio', name: nombre, value: String(e) }),
      el('span', {}, mayuscula(nombreDe(caso, e)))))));

  const veredicto = el('p', { class: 'veredicto', role: 'status' });
  const rendirse = el('button', {
    type: 'button', class: 'discreto', hidden: juicio.fallos() === 0,
    click: () => {
      aviso.textContent = juicio.avisoRendirse();
      rendirse.hidden = true;
      confirmar.hidden = false;
      confirmar.scrollIntoView({ block: 'nearest' });
      sigo.focus({ preventScroll: true });
    },
  }, 'Ver la solución');
  const aviso = el('p', {});
  const sigo = el('button', {
    type: 'button', class: 'discreto',
    click: () => { confirmar.hidden = true; rendirse.hidden = false; rendirse.focus(); },
  }, 'Seguir intentándolo');
  const confirmar = el('div', { class: 'confirmar', role: 'group', 'aria-label': 'Confirmar', hidden: true },
    aviso, sigo,
    el('button', { type: 'button', class: 'discreto', click: () => cerrar('rendido') }, 'Sí, ver la solución'));

  const formulario = el('form', {
    submit: (ev) => {
      ev.preventDefault();
      const datos = new FormData(formulario);
      const elegido = ['quien', 'veneno', 'lugar'].map((n) => datos.get(n));
      if (elegido.includes(null)) {
        veredicto.textContent = 'Falta elegir. Una acusación lleva persona, veneno y lugar.';
        return;
      }
      const acusacion = elegido.map(Number);
      if (acusacion.every((e, i) => e === verdadera[i])) return cerrar('resuelto');
      const nueva = juicio.alFallar(acusacion);
      veredicto.textContent = respuestaDelJuez(nueva, juicio.fallos());
      rendirse.hidden = !confirmar.hidden;
    },
    change: () => { veredicto.textContent = ''; },
  },
    juicio.marcas,
    eleccion('¿Quién fue?', 'quien', SOSPECHOSO),
    eleccion('¿Con qué veneno?', 'veneno', VENENO),
    eleccion('¿Dónde?', 'lugar', LUGAR),
    veredicto,
    el('button', { type: 'submit', class: 'principal' }, 'Acusar'),
    rendirse, confirmar,
  );

  function cerrar(fin: Fin): void {
    juicio.alCerrar(fin);
    mostrarSolucion(fin);
    raiz.dispatchEvent(new CustomEvent('cerrado', { bubbles: true }));
    raiz.querySelector('h2')!.focus({ preventScroll: true });
  }

  function mostrarSolucion(fin: Fin): void {
    const [quien, veneno, lugar] = verdadera.map((e) => nombreDe(caso, e)) as [string, string, string];
    raiz.replaceChildren(
      el('div', { class: 'sentencia' },
        el('h2', { tabindex: '-1' }, fin === 'resuelto' ? 'Caso resuelto' : 'La solución'),
        el('p', {}, `${mayuscula(quien)}, con ${veneno}, en ${lugar}.`)),
      el('div', { class: 'epilogo' }, ...juicio.epilogo()),
      el('h3', {}, 'Cómo se deduce'),
      el('ol', { class: 'pasos' },
        ...explicar(caso, caso.pasos).map((p) => el('li', { class: p.startsWith('✓') ? 'si' : 'no' }, p.slice(2))),
        el('li', { class: 'forense' }, explicarForense(caso))),
      el('h3', {}, 'Los tres, en su sitio'),
      el('ul', { class: 'reparto' }, ...solucionPorSospechoso(caso).map((s) => el('li', {}, el('b', {}, mayuscula(s.nombre)), ` ${s.veneno}, ${s.lugar}`))),
    );
  }

  if (juicio.fin) mostrarSolucion(juicio.fin);
  else raiz.append(formulario);
  return raiz;
}
