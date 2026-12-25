/** Todas las pistas verdaderas que se pueden dar sobre una solución. */
import { type Reparto, mayuscula } from './lengua.ts';
import {
  type Asignacion, type Categoria, type Entidad, type Hecho, type Pista,
  type PistaForense, type TipoPista,
  ENTIDADES, LUGAR, SOSPECHOSO, VENENO, categoriaDe, miembros,
} from './tipos.ts';

const frase = (s: string): string => `${mayuscula(s)}.`;

type Rasgo = (r: Reparto, e: Entidad) => boolean;

/** Cómo se dice cada uno está en lengua.ts, en este mismo orden. */
const RASGOS: Record<Categoria, readonly Rasgo[]> = {
  [SOSPECHOSO]: [
    (r, e) => r.sospechosos[e % 3]!.anteojos,
    (r, e) => r.sospechosos[e % 3]!.luto,
    (r, e) => r.sospechosos[e % 3]!.zurdera,
  ],
  [VENENO]: [(r, e) => r.venenos[e % 3]!.enPolvo],
  [LUGAR]: [(r, e) => r.lugares[e % 3]!.luzNatural],
};

export function pistasPosibles(r: Reparto, solucion: Asignacion): Record<TipoPista, Pista[]> {
  const { lengua } = r;
  const juntos = (a: Entidad, b: Entidad): boolean => solucion[a] === solucion[b];
  const salida: Record<TipoPista, Pista[]> = { afirmacion: [], negacion: [], doble: [], rasgo: [], terna: [], alternativa: [] };

  for (const a of ENTIDADES) for (const b of ENTIDADES) {
    if (categoriaDe(a) >= categoriaDe(b)) continue;
    const valor = juntos(a, b);
    let texto = frase(lengua.dato(r, a, b, valor));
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
        texto: frase(lengua.doble(r, a, b, c)),
      });
    }

    for (const cat of otras) for (const [i, tiene] of RASGOS[cat].entries()) {
      const suyo = miembros(cat).find((e) => juntos(a, e))!;
      const valor = tiene(r, suyo);
      const encajan = miembros(cat).filter((e) => tiene(r, e) === valor);
      if (encajan.length === 3) continue;
      const datos: Hecho[] = encajan.length === 1
        ? [{ a, b: suyo, valor: true }]
        : miembros(cat).filter((e) => !encajan.includes(e)).map((b) => ({ a, b, valor: false }));
      salida.rasgo.push({ tipo: 'rasgo', datos, texto: frase(lengua.rasgo(r, a, lengua.rasgos[cat][i]![valor ? 'si' : 'no'])) });
    }
  }

  // Tres identidades que son tres personas distintas, contado de dos maneras.
  for (const s of miembros(SOSPECHOSO)) for (const v of miembros(VENENO)) for (const l of miembros(LUGAR)) {
    if (juntos(s, v) || juntos(s, l) || juntos(v, l)) continue;
    const datos: Hecho[] = [{ a: s, b: v, valor: false }, { a: s, b: l, valor: false }, { a: v, b: l, valor: false }];
    const [x, y] = miembros(SOSPECHOSO).filter((e) => e !== s) as [Entidad, Entidad];
    salida.terna.push(
      { tipo: 'terna', datos, texto: frase(lengua.terna(r, s, v, l)) },
      { tipo: 'terna', datos, texto: frase(lengua.pareja(r, x, y, v, l)) },
    );
  }

  // «Una de dos»: una mitad es verdad y la otra no.
  const pares = ENTIDADES.flatMap((a) => ENTIDADES.filter((b) => categoriaDe(a) < categoriaDe(b)).map((b) => ({ a, b, valor: true })));
  pares.forEach((una, i) => pares.slice(i + 1).forEach((otra) => {
    if (juntos(una.a, una.b) === juntos(otra.a, otra.b)) return;
    // En la misma línea equivaldría a una negación corriente.
    const mismaCuadricula = categoriaDe(una.a) === categoriaDe(otra.a) && categoriaDe(una.b) === categoriaDe(otra.b);
    if (mismaCuadricula && (una.a === otra.a || una.b === otra.b)) return;
    salida.alternativa.push({ tipo: 'alternativa', datos: [{ una, otra }], texto: lengua.alternativa(r, { una, otra }) });
  }));
  return salida;
}

export function pistaForense(r: Reparto, tipo: PistaForense['tipo'], revela: Entidad): PistaForense {
  const texto = tipo === 'lugar'
    ? r.lengua.forenseLugar(r.lugares[revela % 3]!.nombre)
    : r.lengua.forenseSintomas(r.venenos[revela % 3]!.sintomas);
  return { tipo, revela, texto };
}
