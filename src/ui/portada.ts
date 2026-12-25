/** Qué dicen los botones de la portada del caso y del cartel de espera. Sin DOM, para poder comprobarlo. */
import type { Guardado } from './guardado.ts';
import type { Textos } from './textos.ts';

export interface Botones {
  /** Primera vez: aprender va delante, como botón principal. */
  nuevo: boolean;
  aprender: string;
  entrar: string;
  /** El principal al terminar el tutorial, que lleva al caso. */
  trasTutorial: string;
}

export function botones({ partida, iniciado }: Pick<Guardado, 'partida' | 'iniciado'>, textos: Textos): Botones {
  const { fin, tiempo, tablero, tachadas, fallidas } = partida;
  const empezado = tiempo > 0 || fallidas.length > 0 || tachadas.length > 0 || Object.keys(tablero).length > 0;
  const nuevo = !iniciado && !empezado && !fin;
  const aMedias = fin ? textos.portada.repasar : empezado ? textos.portada.seguir : null;
  return {
    nuevo,
    aprender: nuevo ? textos.portada.aprenderPrimero : textos.aprender,
    entrar: aMedias ?? (nuevo ? textos.portada.yaSabe : textos.portada.abrir),
    trasTutorial: aMedias ?? textos.tutorial.abrirHoy,
  };
}

/** Los dos primeros del cartel de espera: el principal y el segundo. */
export const botonesDeEspera = (aprendido: boolean, textos: Textos): { que: 'tutorial' | 'ensayos'; rotulo: string }[] => (aprendido
  ? [{ que: 'ensayos', rotulo: textos.ensayos.jugar }, { que: 'tutorial', rotulo: textos.aprender }]
  : [{ que: 'tutorial', rotulo: textos.portada.aprenderPrimero }, { que: 'ensayos', rotulo: textos.ensayos.yaSabe }]);
