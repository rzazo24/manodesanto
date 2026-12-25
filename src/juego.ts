/** El caso del día. Se carga solo a partir del estreno (ver main.ts). */
import { numeroDeCaso } from './logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from './logica/generador.ts';
import { mayuscula } from './logica/lengua.ts';
import { crearCompartir, resumen, textoCompartir } from './ui/compartir.ts';
import { crearCuadricula } from './ui/cuadricula.ts';
import { el } from './ui/dom.ts';
import { CLAVE, Cronometro, Guardado, almacenLocal, rachaVigente } from './ui/guardado.ts';
import { fechaDeHoy, pruebas } from './ui/hoy.ts';
import { crearCambioDeIdioma, direccion, enSuIdioma, t } from './ui/idioma.ts';
import { crearInstalar } from './ui/instalar.ts';
import { crearAcusacion, crearFichas, crearMarcas, crearPistas } from './ui/paneles.ts';
import { Historial } from './ui/partida.ts';
import { botones } from './ui/portada.ts';
import { crearTutorial } from './ui/tutorial.ts';

function almacen(): Storage | null {
  const local = almacenLocal();
  if (pruebas?.has('cero')) local?.removeItem(CLAVE);
  return local;
}

// La compilación falla si falta la semilla (vite.config.ts); la de prueba es para desarrollo.
const original = generarCaso(fechaDeHoy(), import.meta.env.VITE_SEMILLA || SEMILLA_DE_PRUEBA);
const guardado = new Guardado(almacen(), original);
const historial = new Historial(guardado.partida.tablero, guardado.partida.pasado);
const crono = new Cronometro(guardado.partida.tiempo, () => performance.now());

const racha = (): number => rachaVigente(guardado.racha, original.numero);
const fallos = (): number => guardado.partida.fallidas.length;
const hayCasoNuevo = (): boolean => numeroDeCaso(fechaDeHoy()) > original.numero;

const juego = document.querySelector('#juego')!;
let mesa: HTMLElement;

/** Construye todas las pantallas en el idioma actual, a partir de lo guardado. */
function montar(): void {
  const caso = enSuIdioma(original);
  const textos = t();
  const { dias } = textos.final;

  const marcas = crearMarcas(caso);
  marcas.pintar(historial.actual);

  const acusacion = crearAcusacion(caso, {
    marcas: marcas.nodo,
    fallos,
    fin: guardado.partida.fin,
    alFallar: (acusacion) => guardado.fallar(acusacion, crono.ms),
    alCerrar: (fin) => {
      crono.parar();
      guardado.guardar({ tiempo: crono.ms });
      guardado.cerrar(fin);
    },
    avisoRendirse: () => (racha() > 0
      ? textos.acusar.pierdeRacha(dias(racha()))
      : textos.acusar.noCuenta),
    epilogo: () => [
      el('p', {}, guardado.partida.fin === 'resuelto'
        ? `${mayuscula(resumen(guardado.partida.tiempo, fallos()))}. ${textoRacha()}`
        : textos.final.rendido),
      ...(guardado.partida.fin === 'resuelto' ? [crearCompartir(textoCompartir(caso.numero, guardado.partida.tiempo, fallos(), direccion()))] : []),
      hayCasoNuevo()
        ? el('button', { type: 'button', class: 'discreto', click: () => location.reload() }, textos.final.casoNuevo)
        : el('p', {}, textos.final.proximo),
    ],
  });

  function textoRacha(): string {
    const { mejor } = guardado.racha;
    if (racha() === 0) return mejor > 0 ? textos.final.suMejor(dias(mejor)) : '';
    return textos.final.racha(dias(racha())) + (mejor > racha() ? textos.final.laMejor(dias(mejor)) : '');
  }

  const paneles = [
    { id: 'pistas', nombre: textos.mesa.pistas, contenido: crearPistas(caso, guardado.partida.tachadas, (tachadas) => guardado.guardar({ tachadas, tiempo: crono.ms })) },
    { id: 'fichas', nombre: textos.mesa.fichas, contenido: crearFichas(caso, () => aprender(mesa)) },
    { id: 'acusar', nombre: textos.mesa.acusar, contenido: acusacion },
  ].map(({ id, nombre, contenido }) => ({
    id,
    /** Por dónde iba leyendo: al volver a la pestaña sigue ahí. */
    altura: 0,
    pestana: el('button', {
      type: 'button', role: 'tab', id: `pestana-${id}`, 'aria-controls': `panel-${id}`, click: () => abrir(id),
    }, nombre),
    panel: el('div', { role: 'tabpanel', id: `panel-${id}`, 'aria-labelledby': `pestana-${id}`, class: 'panel', hidden: true }, contenido),
  }));

  const pestanas = el('div', { role: 'tablist', class: 'pestanas', 'aria-label': textos.mesa.secciones }, ...paneles.map((p) => p.pestana));
  mesa = el('main', { class: 'mesa', hidden: true },
    el('header', { class: 'barra' },
      el('span', { class: 'marca-casa' }, 'Mano de Santo'),
      el('span', { class: 'numero-caso' }, textos.numeroDeCaso(caso.numero)),
      el('button', { type: 'button', class: 'enlace', click: () => aprender(mesa) }, textos.comoSeJuega)),
    crearCuadricula(caso, {
      historial,
      alCambiar: () => {
        marcas.pintar(historial.actual);
        guardado.guardar({ tablero: historial.actual, pasado: historial.pasado, tiempo: crono.ms });
      },
    }).nodo,
    ...paneles.map((p) => p.panel),
    pestanas,
  );

  /** Lo que se desplaza: el panel o, con el móvil tumbado, la página entera. */
  const queSeMueve = (panel: HTMLElement): Element =>
    (getComputedStyle(panel).overflowY === 'visible' ? document.scrollingElement! : panel);

  function recordarSitio(): void {
    for (const p of paneles) if (!p.panel.hidden) p.altura = queSeMueve(p.panel).scrollTop;
  }

  function abrir(id: string): void {
    if (!mesa.hidden) recordarSitio();
    mesa.dataset.vista = id;
    for (const p of paneles) {
      const activo = p.id === id;
      p.pestana.setAttribute('aria-selected', String(activo));
      p.pestana.tabIndex = activo ? 0 : -1;
      p.panel.hidden = !activo;
    }
    for (const p of paneles) if (p.id === id) queSeMueve(p.panel).scrollTop = p.altura;
  }

  pestanas.addEventListener('keydown', (ev) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!paso) return;
    const i = paneles.findIndex((p) => !p.panel.hidden);
    const nuevo = paneles[(i + paso + paneles.length) % paneles.length]!;
    abrir(nuevo.id);
    nuevo.pestana.focus();
  });
  mesa.addEventListener('cerrado', () => {
    for (const p of paneles) if (!p.panel.hidden) queSeMueve(p.panel).scrollTop = 0;
  });

  const estado = el('p', { class: 'estado' });
  const entrar = el('button', { type: 'button', click: () => irA(mesa) });
  const ensenar = el('button', { type: 'button', click: () => aprender(portada) });

  function pintarPortada(): void {
    const { fin, tiempo } = guardado.partida;
    const rotulos = botones(guardado, textos);
    entrar.textContent = rotulos.entrar;
    ensenar.textContent = rotulos.aprender;
    const [primero, segundo] = rotulos.nuevo ? [ensenar, entrar] : [entrar, ensenar];
    primero.className = 'principal';
    segundo.className = 'discreto';
    estado.after(primero, segundo);
    portada.classList.toggle('primera-vez', rotulos.nuevo);
    estado.textContent = [
      fin === 'resuelto' && `${mayuscula(resumen(tiempo, fallos()))}.`,
      fin === 'rendido' && textos.portada.sinResolver,
      textoRacha(),
      fin && textos.portada.proximo,
      !guardado.funciona && textos.portada.noGuarda,
    ].filter(Boolean).join(' ');
  }

  const portada = el('main', { class: 'portada' },
    crearCambioDeIdioma(montar),
    el('header', { class: 'etiqueta' },
      el('h1', {}, 'Mano de Santo'),
      el('p', { class: 'lema' }, textos.lema),
      textos.nota && el('p', { class: 'nota' }, textos.nota),
      el('p', { class: 'casa' }, `${textos.casa}. ${textos.numeroDeCaso(caso.numero)}`)),
    el('section', { class: 'esquela' },
      el('p', {}, textos.portada.haFallecido, el('b', {}, caso.victima.nombre), '. ', caso.victima.esquela),
      ...textos.portada.reglas.map((r) => el('p', { class: 'reglas' }, r))),
    estado,
    crearInstalar(),
  );

  function irA(pantalla: HTMLElement): void {
    if (!mesa.hidden) recordarSitio();
    for (const p of [portada, mesa]) p.hidden = p !== pantalla;
    if (pantalla !== mesa) return pintarPortada();
    guardado.iniciar();
    contarTiempo();
    const vista = mesa.dataset.vista ?? (guardado.partida.fin ? 'acusar' : 'pistas');
    // Los paneles se ocultan antes de abrir para no pisar el sitio recordado.
    for (const p of paneles) p.panel.hidden = true;
    abrir(vista);
    paneles.find((p) => p.id === vista)!.pestana.focus({ preventScroll: true });
  }

  /** Abre el tutorial y, al salir, vuelve a donde se estaba con todo como estaba. Desde la portada, al terminar ofrece el caso. */
  function aprender(desde: HTMLElement): void {
    if (!mesa.hidden) recordarSitio();
    const volver = (pantalla: HTMLElement) => () => {
      tutorial.remove();
      irA(pantalla);
    };
    const tutorial = crearTutorial({
      salir: volver(desde),
      alTerminar: () => guardado.iniciar(),
      // Desde el propio caso basta con volver a él.
      despues: desde === portada ? { rotulo: botones(guardado, textos).trasTutorial, abrir: volver(mesa) } : undefined,
    });
    portada.hidden = mesa.hidden = true;
    contarTiempo();
    juego.append(tutorial);
    document.scrollingElement!.scrollTop = 0;
  }

  pintarPortada();
  juego.replaceChildren(portada, mesa);
}

/** El tiempo corre solo con el caso abierto y a la vista. */
function contarTiempo(): void {
  if (!mesa.hidden && !document.hidden && !guardado.partida.fin) return crono.seguir();
  crono.parar();
  if (!guardado.partida.fin) guardado.guardar({ tiempo: crono.ms });
}

document.addEventListener('visibilitychange', () => {
  // Al volver otro día: si no hay nada a medias, se abre el caso nuevo.
  if (!document.hidden && hayCasoNuevo() && (guardado.partida.fin || crono.ms === 0)) return location.reload();
  contarTiempo();
});
window.addEventListener('pagehide', () => { crono.parar(); if (!guardado.partida.fin) guardado.guardar({ tiempo: crono.ms }); });
window.addEventListener('pageshow', contarTiempo);

montar();
