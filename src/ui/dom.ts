type Hijo = Node | string | false | null | undefined;
type Atributos = Record<string, string | boolean | ((e: Event) => void)>;

/** Crea un elemento. Los textos van siempre como texto, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K, atributos: Atributos = {}, ...hijos: Hijo[]
): HTMLElementTagNameMap[K] {
  const nodo = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) {
    if (typeof v === 'function') nodo.addEventListener(k, v);
    else if (typeof v === 'boolean') nodo.toggleAttribute(k, v);
    else nodo.setAttribute(k, v);
  }
  nodo.append(...hijos.filter((h): h is Node | string => Boolean(h)));
  return nodo;
}

const SVG = 'http://www.w3.org/2000/svg';

export function dibujo(clase: string, caja: string, ...trazos: string[]): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', clase);
  svg.setAttribute('viewBox', caja);
  svg.setAttribute('aria-hidden', 'true');
  for (const d of trazos) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}
