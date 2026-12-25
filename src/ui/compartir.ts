import { el } from './dom.ts';
import { formatoTiempo } from './guardado.ts';

/** Cada acusación fallida cuenta como un inocente acusado. */
export function resumen(tiempo: number, fallos: number): string {
  const como = fallos === 0 ? 'a la primera' : `con ${fallos} ${fallos === 1 ? 'inocente acusado' : 'inocentes acusados'}`;
  return `resuelto en ${formatoTiempo(tiempo)}, ${como}`;
}

/** Sin spoilers: ni nombres, ni venenos, ni lugares. El formato es fijo. */
export const textoCompartir = (numero: number, tiempo: number, fallos: number, direccion: string): string =>
  `Mano de Santo #${numero}: ${resumen(tiempo, fallos)} 💀\n${direccion}`;

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Sin HTTPS (por ejemplo, en la red local) no hay portapapeles moderno.
    const caja = el('textarea', { readonly: true, class: 'copia', 'aria-hidden': 'true' });
    caja.value = texto;
    document.body.append(caja);
    caja.select();
    caja.setSelectionRange(0, texto.length);
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      caja.remove();
    }
  }
}

/** En el móvil abre el menú de compartir; si no lo hay, copia el texto. */
export function crearCompartir(
  texto: string, rotulo = 'Compartir', clase: 'principal' | 'discreto' = 'principal',
): HTMLElement {
  const estado = el('p', { class: 'copiado', role: 'status' });
  const boton = el('button', {
    type: 'button', class: clase,
    click: async () => {
      estado.textContent = '';
      if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
        try {
          return await navigator.share({ text: texto });
        } catch (e) {
          // Cerrar el menú sin elegir nada no es un fallo.
          if (e instanceof DOMException && e.name === 'AbortError') return;
        }
      }
      const copiado = await copiar(texto);
      boton.focus({ preventScroll: true });
      estado.textContent = copiado ? 'Copiado. Péguelo donde quiera.' : `No se ha podido copiar. El texto es: ${texto}`;
    },
  }, rotulo);
  return el('div', { class: 'compartir' }, boton, estado);
}
