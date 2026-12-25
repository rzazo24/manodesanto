/** Estado de la cuadrícula del jugador. Lógica pura, sin DOM. */
import { type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, categoriaDe, miembros } from '../logica/tipos.ts';

export type Marca = 'no' | 'si';
/** Solo lo que ha puesto el jugador; las casillas vacías no aparecen. */
export type Tablero = Readonly<Record<string, Marca>>;

const clave = (a: Entidad, b: Entidad): string => (a < b ? `${a}-${b}` : `${b}-${a}`);

export const marcaEn = (t: Tablero, a: Entidad, b: Entidad): Marca | undefined => t[clave(a, b)];

/** El ✓ de la misma fila o columna que ya descarta esta casilla, si lo hay. */
export function tachadaPor(t: Tablero, a: Entidad, b: Entidad): [Entidad, Entidad] | undefined {
  for (const x of miembros(categoriaDe(b))) if (x !== b && marcaEn(t, a, x) === 'si') return [a, x];
  for (const x of miembros(categoriaDe(a))) if (x !== a && marcaEn(t, x, b) === 'si') return [x, b];
  return undefined;
}

/**
 * Vacía → ✗ → ✓ → vacía. Una casilla descartada por un ✓ no puede llevar otro
 * ✓; si está vacía se devuelve el mismo tablero, porque no hay nada que cambiar.
 */
export function tocar(t: Tablero, a: Entidad, b: Entidad): Tablero {
  const k = clave(a, b);
  const { [k]: actual, ...resto } = t;
  if (tachadaPor(t, a, b)) return actual ? resto : t;
  if (!actual) return { ...t, [k]: 'no' };
  return actual === 'no' ? { ...t, [k]: 'si' } : resto;
}

/**
 * Los ✓ del jugador, uno por línea: cada sospechoso con su veneno y su lugar, y
 * luego cada veneno con su lugar si eso no se lee ya en la línea de alguien.
 * Es lo que ha marcado, sin deducir nada por él.
 */
export function vistos(t: Tablero): { de: Entidad; con: Entidad[] }[] {
  const suyos = (a: Entidad, c: Categoria) => miembros(c).filter((b) => marcaEn(t, a, b) === 'si');
  const personas = miembros(SOSPECHOSO).map((de) => ({ de, con: [...suyos(de, VENENO), ...suyos(de, LUGAR)] }));
  const sueltos = miembros(VENENO).map((de) => ({
    de, con: suyos(de, LUGAR).filter((l) => !personas.some(({ con }) => con.includes(de) && con.includes(l))),
  }));
  return [...personas, ...sueltos].filter(({ con }) => con.length > 0);
}

/** Tablero con deshacer. Borrar también se puede deshacer. */
export class Historial {
  actual: Tablero;
  pasado: Tablero[];

  constructor(actual: Tablero = {}, pasado: readonly Tablero[] = []) {
    this.actual = actual;
    this.pasado = [...pasado];
  }

  poner(t: Tablero): void {
    if (t === this.actual) return;
    this.pasado.push(this.actual);
    this.actual = t;
  }

  borrar(): void {
    if (Object.keys(this.actual).length > 0) this.poner({});
  }

  deshacer(): void {
    this.actual = this.pasado.pop() ?? this.actual;
  }

  get sePuedeDeshacer(): boolean {
    return this.pasado.length > 0;
  }
}
