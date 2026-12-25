/** El caso del día. Se carga solo a partir del estreno (ver main.ts). */
import { ENSAYOS } from './logica/ensayos.ts';
import { numeroDeCaso } from './logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from './logica/generador.ts';
import { mayuscula } from './logica/lengua.ts';
import { crearCompartir, resumen, textoCompartir } from './ui/compartir.ts';
import { el } from './ui/dom.ts';
import { CLAVE, Guardado, almacenLocal, claveDeEnsayo, rachaVigente } from './ui/guardado.ts';
import { fechaDeHoy, pruebas } from './ui/hoy.ts';
import { crearCambioDeIdioma, direccion, enSuIdioma, t } from './ui/idioma.ts';
import { crearInstalar } from './ui/instalar.ts';
import { type Mesa, crearMesa, crearSesion, fallosDe, vigilarTiempo } from './ui/mesa.ts';
import { botones } from './ui/portada.ts';
import { abrirPracticas } from './ui/practicas.ts';
import { crearTutorial } from './ui/tutorial.ts';

function almacen(): Storage | null {
  const local = almacenLocal();
  if (pruebas?.has('cero')) for (const clave of [CLAVE, ...ENSAYOS.map(claveDeEnsayo)]) local?.removeItem(clave);
  return local;
}

// La compilación falla si falta la semilla (vite.config.ts); la de prueba es para desarrollo.
const original = generarCaso(fechaDeHoy(), import.meta.env.VITE_SEMILLA || SEMILLA_DE_PRUEBA);
const guardado = new Guardado(almacen(), original);
const sesion = crearSesion(original, guardado);

const racha = (): number => rachaVigente(guardado.racha, original.numero);
const fallos = (): number => fallosDe(sesion);
const hayCasoNuevo = (): boolean => numeroDeCaso(fechaDeHoy()) > original.numero;

const juego = document.querySelector('#juego')!;
let mesa: Mesa;
const aLaVista = (): boolean => mesa.nodo.isConnected && !mesa.nodo.hidden;

/** Construye todas las pantallas en el idioma actual, a partir de lo guardado. */
function montar(): void {
  const { numero, victima } = enSuIdioma(original);
  const textos = t();
  const { dias } = textos.final;

  function textoRacha(): string {
    const { mejor } = guardado.racha;
    if (racha() === 0) return mejor > 0 ? textos.final.suMejor(dias(mejor)) : '';
    return textos.final.racha(dias(racha())) + (mejor > racha() ? textos.final.laMejor(dias(mejor)) : '');
  }

  mesa = crearMesa(sesion, {
    rotulo: textos.numeroDeCaso(numero),
    boton: { rotulo: textos.comoSeJuega, en: ['fichas'], pulsar: () => practicar(mesa.nodo) },
    avisoRendirse: () => (racha() > 0
      ? textos.acusar.pierdeRacha(dias(racha()))
      : textos.acusar.noCuenta),
    epilogo: () => [
      el('p', {}, guardado.partida.fin === 'resuelto'
        ? `${mayuscula(resumen(guardado.partida.tiempo, fallos()))}. ${textoRacha()}`
        : textos.final.rendido),
      ...(guardado.partida.fin === 'resuelto' ? [crearCompartir(textoCompartir(numero, guardado.partida.tiempo, fallos(), direccion()))] : []),
      hayCasoNuevo()
        ? el('button', { type: 'button', class: 'discreto', click: () => location.reload() }, textos.final.casoNuevo)
        : el('p', {}, textos.final.proximo),
    ],
  });

  const estado = el('p', { class: 'estado' });
  const entrar = el('button', { type: 'button', click: () => irA(mesa.nodo) });
  // La primera vez, directo al tutorial; después, a elegir entre tutorial y ensayos.
  const ensenar = el('button', { type: 'button', click: () => (botones(guardado, textos).nuevo ? aprender(portada) : practicar(portada)) });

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
      el('p', { class: 'casa' }, `${textos.casa}. ${textos.numeroDeCaso(numero)}`)),
    el('section', { class: 'esquela' },
      el('p', {}, textos.portada.haFallecido, el('b', {}, victima.nombre), '. ', victima.esquela),
      ...textos.portada.reglas.map((r) => el('p', { class: 'reglas' }, r))),
    estado,
    crearInstalar(),
  );

  function irA(pantalla: HTMLElement): void {
    for (const p of [portada, mesa.nodo]) p.hidden = p !== pantalla;
    if (pantalla !== mesa.nodo) return pintarPortada();
    guardado.iniciar();
    mesa.mostrar();
    contarTiempo();
  }

  /** Oculta lo que haya, con el sitio apuntado y el reloj parado. */
  function apartar(): void {
    if (aLaVista()) mesa.recordarSitio();
    portada.hidden = mesa.nodo.hidden = true;
    contarTiempo();
  }

  /** «Cómo se juega»: tutorial y ensayos. Al salir vuelve a donde se estaba. */
  function practicar(desde: HTMLElement): void {
    apartar();
    abrirPracticas({ raiz: juego, volver: () => irA(desde), tutorial: () => aprender(desde) });
  }

  /** Abre el tutorial y, al salir, vuelve a donde se estaba con todo como estaba. Desde la portada, al terminar ofrece el caso. */
  function aprender(desde: HTMLElement): void {
    apartar();
    const volver = (pantalla: HTMLElement) => () => {
      tutorial.remove();
      irA(pantalla);
    };
    const tutorial = crearTutorial({
      salir: volver(desde),
      alTerminar: () => guardado.iniciar(),
      // Desde el propio caso basta con volver a él.
      despues: desde === portada ? { rotulo: botones(guardado, textos).trasTutorial, abrir: volver(mesa.nodo) } : undefined,
    });
    juego.append(tutorial);
    document.scrollingElement!.scrollTop = 0;
  }

  pintarPortada();
  juego.replaceChildren(portada, mesa.nodo);
}

document.addEventListener('visibilitychange', () => {
  // Al volver otro día: si no hay nada a medias, tampoco un ensayo, se abre el caso nuevo.
  if (!document.hidden && mesa.nodo.isConnected && hayCasoNuevo() && (guardado.partida.fin || sesion.crono.ms === 0)) location.reload();
});
const contarTiempo = vigilarTiempo(sesion, aLaVista);

montar();
