/**
 * El juego en inglés. El caso se genera siempre en español y aquí solo se
 * vuelve a contar: mismas entidades, mismos datos, misma solución.
 */
import { type Lugar, type Sospechoso, type Veneno, type Victima, LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from './catalogo.ts';
import type { Caso } from './generador.ts';
import { type Lengua, type Reparto, mayuscula, nombreDe } from './lengua.ts';
import { pistaForense, pistasPosibles } from './pistas.ts';
import { type Entidad, type Pista, LUGAR, SOSPECHOSO, VENENO, categoriaDe } from './tipos.ts';

const en = (lugar: string): string => `${lugar === 'the rooftop' ? 'on' : 'in'} ${lugar}`;

/** «The person…» y no «whoever…»: así se lee sin tropezar en cualquier parte de la frase. */
function sujeto(r: Reparto, e: Entidad): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return n;
  return `the person ${categoriaDe(e) === VENENO ? `carrying ${n}` : en(n)}`;
}

/** Lo que va detrás de «was» o «was not». */
function atributo(r: Reparto, e: Entidad): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return n;
  return categoriaDe(e) === VENENO ? `carrying ${n}` : en(n);
}

function dato(r: Reparto, a: Entidad, b: Entidad, valor: boolean): string {
  if (categoriaDe(a) === VENENO && categoriaDe(b) === LUGAR) return `there was ${valor ? '' : 'no '}${nombreDe(r, a)} ${en(nombreDe(r, b))}`;
  return `${sujeto(r, a)} was ${valor ? '' : 'not '}${atributo(r, b)}`;
}

export const INGLES: Lengua = {
  dato: (r, a, b, valor) => (valor ? `${sujeto(r, a)} was ${atributo(r, b)}` : dato(r, a, b, false)),
  doble: (r, a, b, c) => (categoriaDe(a) === SOSPECHOSO
    ? `${sujeto(r, a)} was neither ${atributo(r, b)} nor ${atributo(r, c)}`
    : `${sujeto(r, a)} was not ${atributo(r, b)} and was not ${atributo(r, c)}`),
  rasgos: {
    [SOSPECHOSO]: [
      { si: 'wore spectacles', no: 'did not wear spectacles' },
      { si: 'was dressed in mourning', no: 'was not dressed in mourning' },
      { si: 'was left-handed', no: 'was right-handed' },
    ],
    [VENENO]: [{ si: 'was carrying a powdered poison', no: 'was carrying a liquid poison' }],
    [LUGAR]: [{ si: 'was somewhere with natural light', no: 'was somewhere without natural light' }],
  },
  rasgo: (r, a, predicado) => `${sujeto(r, a)} ${predicado}`,
  // Con puntos y comas: «Casilda, the person carrying…» se leería como una aposición.
  terna: (r, s, v, l) => `these were three different people: ${sujeto(r, s)}; ${sujeto(r, v)}; and ${sujeto(r, l)}`,
  pareja: (r, x, y, v, l) =>
    `${sujeto(r, x)} and ${sujeto(r, y)} were ${sujeto(r, v)} and ${sujeto(r, l)}, though not necessarily in that order`,
  alternativa: (r, { una, otra }) => {
    const texto = una.a === otra.a && categoriaDe(una.a) === SOSPECHOSO
      ? `${sujeto(r, una.a)} was either ${atributo(r, una.b)} or ${atributo(r, otra.b)}`
      : `either ${dato(r, una.a, una.b, true)}, or ${dato(r, otra.a, otra.b, true)}`;
    return `${mayuscula(texto)}. One or the other, not both.`;
  },
  forenseLugar: (lugar) => `The victim died ${en(lugar)}.`,
  forenseSintomas: ([x, y, z]) => `The victim presented with ${x}, ${y} and ${z}.`,

  hecho: dato,
  cita: (pista) => ` (clue ${pista})`,
  porAlternativa: (conclusion, pista, valor, otra) =>
    `${conclusion}: of the two options in clue ${pista}, the other one ${valor ? 'is false' : 'is already true'} (${otra}).`,
  porCruce: (conclusion, motivos) => `${conclusion}, because ${motivos.join(' and ')}.`,
  porDescarte: (conclusion, descartados) => {
    const [x, y] = descartados.map(({ nombre, cita }) => nombre + cita);
    return `${conclusion}: with ${x} and ${y} ruled out, there is no other option.`;
  },
  finPorSintomas: (forense, culpable, veneno, lugar) =>
    `${forense} That is the work of ${veneno}, which ${culpable} was carrying. And ${culpable} was ${en(lugar)}.`,
  finPorLugar: (forense, culpable, veneno) => `${forense} That is where ${culpable} was, carrying ${veneno}.`,

  sentencia: (culpable, veneno, lugar) => `${mayuscula(culpable)}, with ${veneno}, ${en(lugar)}.`,
  sinArticulo: (nombre) => mayuscula(nombre.replace(/^the /, '')),
};

// Los catálogos van por nombre en español: si allí se cambia uno, aquí salta un error.

const PERSONAS: Record<string, Pick<Sospechoso, 'nombre' | 'ficha' | 'remateLugar' | 'remateVeneno'>> = {
  'don Anselmo': {
    nombre: 'Don Anselmo',
    ficha: 'Apothecary. He dispenses remedies and, when they fail, condolences.',
    remateLugar: 'He charges for house calls, and nobody had paid.',
    remateVeneno: 'That one he sells. Giving it away? Never.',
  },
  'doña Remedios': {
    nombre: 'Doña Remedios',
    ficha: 'Three times a widow. The mourning clothes have paid for themselves.',
    remateLugar: 'In those skirts she would have swept up the evidence too.',
    remateVeneno: 'That one brings back memories of her second husband.',
  },
  Casilda: {
    nombre: 'Casilda',
    ficha: 'Maid. She knows which stains come out and which are best not mentioned.',
    remateLugar: 'She would not be seen dead scrubbing that floor.',
    remateVeneno: 'That one does nothing for stains.',
  },
  'doña Virtudes': {
    nombre: 'Doña Virtudes',
    ficha: 'At Mass every day. She prays for her enemies, by name and date.',
    remateLugar: 'She only goes where there is somebody to disapprove of.',
    remateVeneno: 'That one she saves for Lent.',
  },
  'don Práxedes': {
    nombre: 'Don Práxedes',
    ficha: 'Moneylender. He lends to the living and collects from the heirs.',
    remateLugar: 'He never sets foot in a place he cannot repossess.',
    remateVeneno: 'He asked the price, then asked for something cheaper.',
  },
  'sor Escolástica': {
    nombre: 'Sister Escolástica',
    ficha: 'Nursing nun, in a white habit. No patient has ever complained about her twice.',
    remateLugar: 'Nuns go about in pairs, and she could not find a second.',
    remateVeneno: 'Mother Superior keeps her on a ration of that one.',
  },
  Baltasar: {
    nombre: 'Baltasar',
    ficha: 'Gravedigger. He asks after your health with professional interest.',
    remateLugar: 'Nobody could dig in there.',
    remateVeneno: 'That one spoils the merchandise.',
  },
  'don Fulgencio': {
    nombre: 'Don Fulgencio',
    ficha: 'Physician. He signs the death certificate before the visit, to save time.',
    remateLugar: 'He makes no visits without payment in advance.',
    remateVeneno: 'That one he cannot even prescribe, and he has prescribed worse.',
  },
  Eulalia: {
    nombre: 'Eulalia',
    ficha: 'Cigar maker from Lavapiés. She smokes, swears and inherits, in that order.',
    remateLugar: 'She would have left ash: she smokes like a locomotive.',
    remateVeneno: 'Nobody could roll a cigarette with that one.',
  },
};

const TOSIGOS: Record<string, Pick<Veneno, 'nombre' | 'ficha' | 'sintomas'>> = {
  'el arsénico': {
    nombre: 'arsenic',
    ficha: 'A favourite with heirs. It tastes of nothing. So does a mother-in-law’s soup.',
    sintomas: ['vomiting', 'stomach pains', 'breath that smells of garlic'],
  },
  'la belladona': {
    nombre: 'belladonna',
    ficha: 'It gives a lady a beautiful gaze. Particularly the last one.',
    sintomas: ['dilated pupils', 'a dry mouth', 'delirium'],
  },
  'la estricnina': {
    nombre: 'strychnine',
    ficha: 'For rats, foxes and brothers-in-law.',
    sintomas: ['convulsions', 'an arched back', 'a forced grin'],
  },
  'el láudano': {
    nombre: 'laudanum',
    ficha: 'It soothes coughs, nerves and, if you persist, everything else.',
    sintomas: ['pinpoint pupils', 'overwhelming drowsiness', 'very slow breathing'],
  },
  'el ácido prúsico': {
    nombre: 'prussic acid',
    ficha: 'Quick and painless. For whoever serves it.',
    sintomas: ['breath that smells of bitter almonds', 'rosy pink skin', 'a sudden collapse'],
  },
  'la cicuta': {
    nombre: 'hemlock',
    ficha: 'The ancient Greeks recommended it. There are none of them left.',
    sintomas: ['paralysed legs', 'a chill creeping up from the feet', 'a clear head to the very end'],
  },
  'la digital': {
    nombre: 'foxglove',
    ficha: 'Good for the heart, until it stops being so.',
    sintomas: ['an irregular pulse', 'yellow-tinted vision', 'halos around the lights'],
  },
  'el acónito': {
    nombre: 'aconite',
    ficha: 'A lovely flower. It looks well on the table and better on the wreath.',
    sintomas: ['a tingling tongue', 'a numb face', 'cold sweats'],
  },
  'el aceite fosforado': {
    nombre: 'phosphorus oil',
    ficha: 'It lights up the deceased from within. Saves on candles.',
    sintomas: ['breath that glows in the dark', 'yellow skin', 'a burning throat'],
  },
};

const SITIOS: Record<string, Pick<Lugar, 'nombre' | 'ficha'>> = {
  'la rebotica': { nombre: 'the dispensary', ficha: 'Where prescriptions are made up and syrups watered down.' },
  'el sótano': { nombre: 'the cellar', ficha: 'Damp, silent and with room to spare.' },
  'el patio': { nombre: 'the courtyard', ficha: 'The geraniums are remarkably well fed. Best not to ask.' },
  'el desván': { nombre: 'the attic', ficha: 'It holds old furniture and the odd unclaimed relative.' },
  'el portal': { nombre: 'the hallway', ficha: 'The doorkeeper sees everything, and tells it better.' },
  'la cocina': { nombre: 'the kitchen', ficha: 'The broth could raise the dead. No luck so far.' },
  'el oratorio': { nombre: 'the chapel', ficha: 'For asking forgiveness. Some prefer to ask in advance.' },
  'la azotea': { nombre: 'the rooftop', ficha: 'Fine views and a loose railing.' },
  'la alcoba': { nombre: 'the bedroom', ficha: 'Where respectable people die.' },
};

const DIFUNTOS: Record<string, Victima> = {
  'don Eufrasio, casero': { nombre: 'Don Eufrasio, landlord', esquela: 'He put the rent up every time a coffin went down.' },
  'doña Leocadia, tía rica': { nombre: 'Doña Leocadia, rich aunt', esquela: 'She had been announcing her will for twenty years. Somebody grew tired of waiting.' },
  'don Melquíades, crítico teatral': { nombre: 'Don Melquíades, theatre critic', esquela: 'He leaves one review unfinished and nobody in tears.' },
  'el coronel Barrientos, retirado': { nombre: 'Colonel Barrientos, retired', esquela: 'He survived two wars, but not afternoon tea.' },
  'don Tadeo, notario': { nombre: 'Don Tadeo, notary', esquela: 'He certified everything except his own end.' },
  'doña Gertrudis, casamentera': { nombre: 'Doña Gertrudis, matchmaker', esquela: 'She brought forty couples together. The wonder is that it took so long.' },
  'don Cosme, inventor de un tónico': { nombre: 'Don Cosme, inventor of a tonic', esquela: 'His tonic cured everything. He never got round to trying it.' },
  'Nicanor, organillero': { nombre: 'Nicanor, organ grinder', esquela: 'He only ever played the one tune. The neighbourhood is observing a grateful silence.' },
  'don Hermógenes, maestro': { nombre: 'Don Hermógenes, schoolmaster', esquela: 'He failed half the neighbourhood. The other half never went to school.' },
  'doña Casta, vidente': { nombre: 'Doña Casta, clairvoyant', esquela: 'She saw many misfortunes coming. This one came from behind.' },
  'don Saturnino, sastre': { nombre: 'Don Saturnino, tailor', esquela: 'He took the measure of all Madrid. Today they are taking his.' },
  'don Abundio, invitado perpetuo': { nombre: 'Don Abundio, perpetual guest', esquela: 'He took a second helping of pudding. He should not have.' },
};

function traducir<T extends { nombre: string }>(x: T, textos: Record<string, Partial<T>>): T {
  const suyo = textos[x.nombre];
  if (!suyo) throw new Error(`Falta en inglés: ${x.nombre}`);
  return { ...x, ...suyo };
}

export const traducirReparto = (r: Reparto): Reparto => ({
  sospechosos: r.sospechosos.map((s) => traducir(s, PERSONAS)),
  venenos: r.venenos.map((v) => traducir(v, TOSIGOS)),
  lugares: r.lugares.map((l) => traducir(l, SITIOS)),
  lengua: INGLES,
});

/** El catálogo entero en inglés, para los tests. */
export const CATALOGO_INGLES = {
  ...traducirReparto({ sospechosos: SOSPECHOSOS, venenos: VENENOS, lugares: LUGARES, lengua: INGLES }),
  victimas: VICTIMAS.map((v) => traducir(v, DIFUNTOS)),
};

/** El mismo caso en inglés. Cada pista se busca entre las posibles, que salen en el mismo orden en los dos idiomas. */
export function traducirCaso(c: Caso): Caso {
  const reparto = traducirReparto(c);
  const originales = pistasPosibles(c, c.solucion);
  const traducidas = pistasPosibles(reparto, c.solucion);
  const pistas = c.pistas.map((p): Pista => {
    const i = originales[p.tipo].findIndex((x) => x.texto === p.texto);
    const suya = traducidas[p.tipo][i];
    if (!suya) throw new Error(`No se encuentra la pista: ${p.texto}`);
    return { ...p, texto: suya.texto };
  });
  return {
    ...c, ...reparto, pistas,
    victima: traducir(c.victima, DIFUNTOS),
    forense: pistaForense(reparto, c.forense.tipo, c.forense.revela),
  };
}
