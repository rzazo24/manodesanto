/** Todas las pistas verdaderas que se pueden dar sobre una solución. */
import type { Lugar, Sospechoso, Veneno } from './catalogo.ts';
import {
  type Asignacion, type Categoria, type Entidad, type Hecho, type Pista,
  type PistaForense, type TipoPista,
  ENTIDADES, LUGAR, SOSPECHOSO, VENENO, categoriaDe, miembros,
} from './tipos.ts';

export interface Reparto {
  sospechosos: readonly Sospechoso[];
  venenos: readonly Veneno[];
  lugares: readonly Lugar[];
}

export const mayuscula = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function nombreDe(r: Reparto, e: Entidad): string {
  const lista = [r.sospechosos, r.venenos, r.lugares][categoriaDe(e)]!;
  return lista[e % 3]!.nombre;
}

function sujeto(r: Reparto, e: Entidad): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return n;
  return categoriaDe(e) === VENENO ? `quien llevaba ${n}` : `quien estaba en ${n}`;
}

function predicado(r: Reparto, e: Entidad, valor: boolean): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return valor ? `era ${n}` : `no era ${n}`;
  if (categoriaDe(e) === VENENO) return valor ? `llevaba ${n}` : `no llevaba ${n}`;
  return valor ? `estaba en ${n}` : `no estuvo en ${n}`;
}

const frase = (s: string): string => `${mayuscula(s)}.`;

interface Rasgo {
  tiene: (r: Reparto, e: Entidad) => boolean;
  si: string;
  no: string;
}

const RASGOS: Record<Categoria, readonly Rasgo[]> = {
  [SOSPECHOSO]: [
    { tiene: (r, e) => r.sospechosos[e % 3]!.anteojos, si: 'gastaba anteojos', no: 'no gastaba anteojos' },
    { tiene: (r, e) => r.sospechosos[e % 3]!.luto, si: 'vestía de luto', no: 'no vestía de luto' },
    { tiene: (r, e) => r.sospechosos[e % 3]!.zurdera, si: 'era de mano zurda', no: 'era de mano diestra' },
  ],
  [VENENO]: [
    { tiene: (r, e) => r.venenos[e % 3]!.enPolvo, si: 'llevaba un veneno en polvo', no: 'llevaba un veneno líquido' },
  ],
  [LUGAR]: [
    { tiene: (r, e) => r.lugares[e % 3]!.luzNatural, si: 'estaba en un sitio con luz natural', no: 'estaba en un sitio sin luz natural' },
  ],
};

export function pistasPosibles(r: Reparto, solucion: Asignacion): Record<TipoPista, Pista[]> {
  const juntos = (a: Entidad, b: Entidad): boolean => solucion[a] === solucion[b];
  const salida: Record<TipoPista, Pista[]> = { afirmacion: [], negacion: [], doble: [], rasgo: [], terna: [], alternativa: [] };

  for (const a of ENTIDADES) for (const b of ENTIDADES) {
    if (categoriaDe(a) >= categoriaDe(b)) continue;
    const valor = juntos(a, b);
    let texto = frase(`${sujeto(r, a)} ${predicado(r, b, valor)}`);
    if (!valor && categoriaDe(a) === VENENO) texto = frase(`${nombreDe(r, a)} no estuvo en ${nombreDe(r, b)}`);
    if (!valor && categoriaDe(a) === SOSPECHOSO) {
      const s = r.sospechosos[a]!;
      texto += ` ${categoriaDe(b) === LUGAR ? s.remateLugar : s.remateVeneno}`;
    }
    salida[valor ? 'afirmacion' : 'negacion'].push({
      tipo: valor ? 'afirmacion' : 'negacion', datos: [{ a, b, valor }], texto,
    });
  }

  for (const a of ENTIDADES) {
    const otras = ([SOSPECHOSO, VENENO, LUGAR] as const).filter((c) => c !== categoriaDe(a));

    // Doble negación: un dato de cada una de las otras dos categorías.
    // El lugar va delante para que se lea «no estuvo en X ni llevaba Y».
    const [c1, c2] = categoriaDe(a) === SOSPECHOSO ? [LUGAR, VENENO] as const : otras as [Categoria, Categoria];
    for (const b of miembros(c1)) for (const c of miembros(c2)) {
      if (juntos(a, b) || juntos(a, c)) continue;
      salida.doble.push({
        tipo: 'doble',
        datos: [{ a, b, valor: false }, { a, b: c, valor: false }],
        texto: frase(`${sujeto(r, a)} ${predicado(r, b, false)} ${predicado(r, c, false).replace(/^no /, 'ni ')}`),
      });
    }

    for (const cat of otras) for (const rasgo of RASGOS[cat]) {
      const suyo = miembros(cat).find((e) => juntos(a, e))!;
      const valor = rasgo.tiene(r, suyo);
      const encajan = miembros(cat).filter((e) => rasgo.tiene(r, e) === valor);
      if (encajan.length === 3) continue;
      const datos: Hecho[] = encajan.length === 1
        ? [{ a, b: suyo, valor: true }]
        : miembros(cat).filter((e) => !encajan.includes(e)).map((b) => ({ a, b, valor: false }));
      salida.rasgo.push({ tipo: 'rasgo', datos, texto: frase(`${sujeto(r, a)} ${valor ? rasgo.si : rasgo.no}`) });
    }
  }

  // Tres identidades que son tres personas distintas, contado de dos maneras.
  for (const s of miembros(SOSPECHOSO)) for (const v of miembros(VENENO)) for (const l of miembros(LUGAR)) {
    if (juntos(s, v) || juntos(s, l) || juntos(v, l)) continue;
    const datos: Hecho[] = [{ a: s, b: v, valor: false }, { a: s, b: l, valor: false }, { a: v, b: l, valor: false }];
    const [x, y] = miembros(SOSPECHOSO).filter((e) => e !== s) as [Entidad, Entidad];
    salida.terna.push(
      { tipo: 'terna', datos, texto: frase(`${sujeto(r, s)}, ${sujeto(r, v)} y ${sujeto(r, l)} eran tres personas distintas`) },
      { tipo: 'terna', datos, texto: frase(`${sujeto(r, x)} y ${sujeto(r, y)} eran, no se sabe en qué orden, ${sujeto(r, v)} y ${sujeto(r, l)}`) },
    );
  }

  // «Una de dos»: una mitad es verdad y la otra no.
  const pares = ENTIDADES.flatMap((a) => ENTIDADES.filter((b) => categoriaDe(a) < categoriaDe(b)).map((b) => ({ a, b, valor: true })));
  pares.forEach((una, i) => pares.slice(i + 1).forEach((otra) => {
    if (juntos(una.a, una.b) === juntos(otra.a, otra.b)) return;
    // En la misma línea equivaldría a una negación corriente.
    const mismaCuadricula = categoriaDe(una.a) === categoriaDe(otra.a) && categoriaDe(una.b) === categoriaDe(otra.b);
    if (mismaCuadricula && (una.a === otra.a || una.b === otra.b)) return;
    const mitad = ({ a, b }: Hecho) => `${categoriaDe(a) === VENENO ? nombreDe(r, a) : sujeto(r, a)} ${predicado(r, b, true)}`;
    const texto = una.a === otra.a && categoriaDe(una.a) === SOSPECHOSO
      ? `${sujeto(r, una.a)}, una de dos: o ${predicado(r, una.b, true)} o ${predicado(r, otra.b, true)}`
      : `una de dos: o ${mitad(una)}, o ${mitad(otra)}`;
    salida.alternativa.push({ tipo: 'alternativa', datos: [{ una, otra }], texto: `${frase(texto)} Las dos cosas, no.` });
  }));
  return salida;
}

export function pistaForense(r: Reparto, tipo: PistaForense['tipo'], revela: Entidad): PistaForense {
  if (tipo === 'lugar') return { tipo, revela, texto: `La víctima murió en ${nombreDe(r, revela)}.` };
  const [x, y, z] = r.venenos[revela % 3]!.sintomas;
  return { tipo, revela, texto: `La víctima presentaba ${x}, ${y} y ${z}.` };
}
