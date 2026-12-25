/** Versión en texto del caso y de su explicación. */
import type { Caso } from './generador.ts';
import { type Reparto, mayuscula, nombreDe } from './pistas.ts';
import type { Paso } from './solver.ts';
import { type Hecho, LUGAR, SOSPECHOSO, VENENO, categoriaDe, miembros } from './tipos.ts';

function enOrden({ a, b, valor }: Hecho): Hecho {
  return a < b ? { a, b, valor } : { a: b, b: a, valor };
}

export function describirHecho(r: Reparto, hecho: Hecho): string {
  const { a, b, valor } = enOrden(hecho);
  const no = valor ? '' : 'no ';
  const verbo = categoriaDe(b) === VENENO ? 'llevaba' : 'estaba en';
  return `${nombreDe(r, a)} ${no}${verbo} ${nombreDe(r, b)}`;
}

const clave = (h: Hecho): string => `${Math.min(h.a, h.b)}-${Math.max(h.a, h.b)}`;

/** Se queda solo con los pasos que hacen falta para situar a los tres sospechosos. */
function pasosNecesarios(pasos: readonly Paso[]): Paso[] {
  const porClave = new Map(pasos.map((p) => [clave(p.hecho), p]));
  const necesarios = new Set<Paso>();
  const seguir = (p: Paso | undefined): void => {
    if (!p || necesarios.has(p)) return;
    necesarios.add(p);
    for (const h of p.porque) seguir(porClave.get(clave(h)));
  };
  for (const p of pasos) {
    if (p.hecho.valor && miembros(SOSPECHOSO).includes(enOrden(p.hecho).a)) seguir(p);
  }
  return pasos.filter((p) => necesarios.has(p));
}

/**
 * Explicación paso a paso, citando de qué pista sale cada dato. Las exclusiones
 * no se cuentan aparte: son tachar el resto de la línea al poner un ✓.
 */
export function explicar(r: Reparto, pasos: readonly Paso[]): string[] {
  const porClave = new Map(pasos.map((p) => [clave(p.hecho), p]));
  const cita = (h: Hecho): string => {
    const origen = porClave.get(clave(h));
    return origen?.regla !== 'pista' ? '' : ` (pista ${origen.pista! + 1})`;
  };
  return pasosNecesarios(pasos).flatMap((p) => {
    if (p.regla === 'exclusion') return [];
    if (p.regla === 'pista') {
      return p.hecho.valor ? [`✓ ${mayuscula(describirHecho(r, p.hecho))}${cita(p.hecho)}.`] : [];
    }
    const conclusion = `${p.hecho.valor ? '✓' : '✗'} ${mayuscula(describirHecho(r, p.hecho))}`;
    if (p.regla === 'alternativa') {
      const otra = p.porque[0]!;
      const motivo = p.hecho.valor ? 'la otra opción no se cumple' : 'ya se cumple la otra opción';
      return [`${conclusion}: de las dos opciones de la pista ${p.pista! + 1}, ${motivo} (${describirHecho(r, otra)}).`];
    }
    if (p.regla === 'cruce') {
      return [`${conclusion}, porque ${p.porque.map((h) => describirHecho(r, h) + cita(h)).join(' y ')}.`];
    }
    const [x, y] = p.porque.map((h) => (categoriaDe(h.b) === SOSPECHOSO ? 'a ' : '') + nombreDe(r, h.b) + cita(h));
    return [`${conclusion}: al descartar ${x} y ${y}, no queda otra opción.`];
  });
}

/** El último paso: de la pista forense al culpable. */
export function explicarForense(c: Caso): string {
  const suyo = (cat: 1 | 2) => nombreDe(c, miembros(cat).find((e) => c.solucion[e] === c.culpable)!);
  const culpable = nombreDe(c, c.culpable);
  return c.forense.tipo === 'sintomas'
    ? `${c.forense.texto} Eso lo causa ${suyo(VENENO)}, que llevaba ${culpable}. Y ${culpable} estaba en ${suyo(LUGAR)}.`
    : `${c.forense.texto} Allí estaba ${culpable}, que llevaba ${suyo(VENENO)}.`;
}

export function solucionPorSospechoso(c: Caso): { nombre: string; veneno: string; lugar: string; culpable: boolean }[] {
  return miembros(SOSPECHOSO).map((s) => {
    const suyo = (cat: 1 | 2) => nombreDe(c, miembros(cat).find((e) => c.solucion[e] === s)!);
    return { nombre: nombreDe(c, s), veneno: suyo(VENENO), lugar: suyo(LUGAR), culpable: s === c.culpable };
  });
}

export function casoEnTexto(c: Caso): string {
  const rasgos = (lista: (string | false)[]) => lista.filter(Boolean).join(', ');
  return [
    `MANO DE SANTO #${c.numero} (${c.fecha})`,
    `Víctima: ${c.victima.nombre}. ${c.victima.esquela}`,
    '',
    'SOSPECHOSOS',
    ...c.sospechosos.map((s) =>
      `- ${mayuscula(s.nombre)} [${rasgos([s.anteojos && 'anteojos', s.luto && 'luto', s.zurdera ? 'mano zurda' : 'mano diestra'])}]. ${s.ficha}`),
    'VENENOS',
    ...c.venenos.map((v) => `- ${mayuscula(v.nombre)} [${v.enPolvo ? 'polvo' : 'líquido'}]: ${v.sintomas.join(', ')}. ${v.ficha}`),
    'LUGARES',
    ...c.lugares.map((l) => `- ${mayuscula(l.nombre)} [${l.luzNatural ? 'con' : 'sin'} luz natural]. ${l.ficha}`),
    '',
    'PISTAS',
    ...c.pistas.map((p, i) => `${i + 1}. ${p.texto}`),
    `${c.pistas.length + 1}. Forense: ${c.forense.texto}`,
    '',
    'SOLUCIÓN',
    ...solucionPorSospechoso(c).map((s) => `- ${mayuscula(s.nombre)}: ${s.veneno}, ${s.lugar}${s.culpable ? '  ← CULPABLE' : ''}`),
    '',
    'CÓMO SE DEDUCE',
    ...explicar(c, c.pasos).map((s) => `- ${s}`),
  ].join('\n');
}
