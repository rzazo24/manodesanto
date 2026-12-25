/** Generador con semilla (FNV-1a + mulberry32). Solo operaciones de 32 bits. */
export class Azar {
  private estado: number;

  constructor(semilla: string) {
    let h = 0x811c9dc5;
    for (let i = 0; i < semilla.length; i++) {
      h = Math.imul(h ^ semilla.charCodeAt(i), 0x01000193);
    }
    this.estado = h >>> 0;
  }

  private siguiente(): number {
    this.estado = (this.estado + 0x6d2b79f5) >>> 0;
    let t = this.estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /** Entero entre 0 y n - 1. */
  entero(n: number): number {
    return Math.floor((this.siguiente() / 0x100000000) * n);
  }

  elegir<T>(lista: readonly T[]): T {
    if (lista.length === 0) throw new Error('No se puede elegir de una lista vacía');
    return lista[this.entero(lista.length)] as T;
  }

  barajar<T>(lista: readonly T[]): T[] {
    const r = [...lista];
    for (let i = r.length - 1; i > 0; i--) {
      const j = this.entero(i + 1);
      [r[i], r[j]] = [r[j] as T, r[i] as T];
    }
    return r;
  }
}
