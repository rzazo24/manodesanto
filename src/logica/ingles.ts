/**
 * El juego en inglés. El caso se genera siempre en español y aquí solo se
 * vuelve a contar: mismas entidades, mismos datos, misma solución.
 */
import { type Lugar, type Sospechoso, type Veneno, type Victima, LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from './catalogo.ts';
import type { Caso } from './generador.ts';
import { type Lengua, type Reparto, mayuscula, nombreDe } from './lengua.ts';
import { conColetilla, pistaForense, pistasPosibles } from './pistas.ts';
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

const PERSONAS: Record<string, Pick<Sospechoso, 'nombre' | 'ficha' | 'rematesLugar' | 'rematesVeneno'>> = {
  'don Anselmo': {
    nombre: 'Don Anselmo',
    ficha: 'Apothecary. He dispenses remedies and, when they fail, condolences.',
    rematesLugar: [
      'He charges for house calls, and nobody had paid.',
      'He asked whether there were customers, and lost interest.',
      'Nobody haggles there, and he gets bored.',
      'He never goes where he cannot hang up a price list.',
    ],
    rematesVeneno: [
      'That one he sells. Giving it away? Never.',
      'That one he keeps count of. His customers, less so.',
      'That one never goes out without an invoice.',
      'That one he keeps for those who pay late.',
    ],
  },
  'doña Remedios': {
    nombre: 'Doña Remedios',
    ficha: 'Three times a widow. The mourning clothes have paid for themselves.',
    rematesLugar: [
      'In those skirts she would have swept up the evidence too.',
      'She met none of her husbands there.',
      'She sets foot nowhere without first asking who stands to inherit.',
      'Three times a widow, and she is still afraid of draughts.',
    ],
    rematesVeneno: [
      'That one brings back memories of her second husband.',
      'That one appears in none of her three inheritances.',
      'With that one, her first husband took far too long.',
      'That one she never repeats: people would notice the habit.',
    ],
  },
  Casilda: {
    nombre: 'Casilda',
    ficha: 'Maid. She knows which stains come out and which are best not mentioned.',
    rematesLugar: [
      'She would not be seen dead scrubbing that floor.',
      'Not on what they pay her.',
      'The last maid to clean there handed in her notice.',
      'If they see her there, they find her something to do.',
    ],
    rematesVeneno: [
      'That one does nothing for stains.',
      'That one is no use even on the silver.',
      'That one comes out of her wages.',
      'The cockroaches in the house find that one laughable.',
    ],
  },
  'doña Virtudes': {
    nombre: 'Doña Virtudes',
    ficha: 'At Mass every day. She prays for her enemies, by name and date.',
    rematesLugar: [
      'She only goes where there is somebody to disapprove of.',
      'You cannot hear the neighbours properly from there.',
      'Her confessor has forbidden her any place she enjoys.',
      'She goes nowhere without being seen to arrive.',
    ],
    rematesVeneno: [
      'That one she saves for Lent.',
      'That one is not in her prayer book.',
      'She consulted the parish priest, who recommended another.',
      'That one she considers a luxury, and luxury is a sin.',
    ],
  },
  'don Práxedes': {
    nombre: 'Don Práxedes',
    ficha: 'Moneylender. He lends to the living and collects from the heirs.',
    rematesLugar: [
      'He never sets foot in a place he cannot repossess.',
      'He valued the place from a distance, and it was not worth the walk.',
      'Nobody owes him money there, and he feels like a stranger.',
      'Wearing out shoe leather without charging interest strikes him as waste.',
    ],
    rematesVeneno: [
      'He asked the price, then asked for something cheaper.',
      'That one cannot be pawned twice.',
      'That one pays no interest.',
      'He was offered that one as security, and turned it down.',
    ],
  },
  'sor Escolástica': {
    nombre: 'Sister Escolástica',
    ficha: 'Nursing nun, in a white habit. No patient has ever complained about her twice.',
    rematesLugar: [
      'Nuns go about in pairs, and she could not find a second.',
      'She never goes where the patients might make a run for it.',
      'To go there she must ask permission, and then forgiveness.',
      'The rule of the convent does not forbid it, but it does hint.',
    ],
    rematesVeneno: [
      'Mother Superior keeps her on a ration of that one.',
      'The alms do not stretch to that one.',
      'With that one, patients never even say thank you.',
      'She took a vow of poverty, and that one is expensive.',
    ],
  },
  Baltasar: {
    nombre: 'Baltasar',
    ficha: 'Gravedigger. He asks after your health with professional interest.',
    rematesLugar: [
      'Nobody could dig in there.',
      'They will not let him in with the shovel, and he will not go without it.',
      'He sees no future in that floor.',
      'Not deep enough for his taste.',
    ],
    rematesVeneno: [
      'That one spoils the merchandise.',
      'That one would bring him work, and he is behind as it is.',
      'That one he would not recommend even to his clients.',
      'That one kills the grass, and then the relatives complain.',
    ],
  },
  'don Fulgencio': {
    nombre: 'Don Fulgencio',
    ficha: 'Physician. He signs the death certificate before the visit, to save time.',
    rematesLugar: [
      'He makes no visits without payment in advance.',
      'It has nowhere to write out a bill.',
      'One has to walk, and he has prescribed himself rest.',
      'Nobody could promise him refreshments.',
    ],
    rematesVeneno: [
      'That one he cannot even prescribe, and he has prescribed worse.',
      'That one he has not prescribed since the business with the mayor.',
      'That one is in volume two, and he never finished volume one.',
      'He has no patients left with an opinion on that one.',
    ],
  },
  Eulalia: {
    nombre: 'Eulalia',
    ficha: 'Cigar maker from Lavapiés. She smokes, swears and inherits, in that order.',
    rematesLugar: [
      'She would have left ash: she smokes like a locomotive.',
      'Swearing out loud is not allowed there.',
      'She is paid by the piece, and wastes no wages on strolls.',
      'She never goes where there is nothing to inherit.',
    ],
    rematesVeneno: [
      'Nobody could roll a cigarette with that one.',
      'She would not give a cigar end for that one.',
      'She swore at that one and left it where it was.',
      'They will not have that one even at the factory, and the factory has everything.',
    ],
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
  // Los de los ensayos.
  'don Ildefonso, figurante': { nombre: 'Don Ildefonso, stage extra', esquela: 'He volunteered for a practice run. Nobody told him of what.' },
  'don Crispín, apuntador de teatro': { nombre: 'Don Crispín, theatre prompter', esquela: 'He knew everybody else’s death by heart.' },
  'doña Perpetua, modelo de escultores': { nombre: 'Doña Perpetua, sculptors’ model', esquela: 'She never moved without permission. Nor has she today.' },
  // Los de los casos diarios.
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
  'doña Petronila, profesora de piano': { nombre: 'Doña Petronila, piano teacher', esquela: 'She taught three generations of neighbours patience. The piano, none of them.' },
  'don Leandro, poeta': { nombre: 'Don Leandro, poet', esquela: 'He swore he would die of love. Somebody got in first.' },
  'doña Tránsito, plañidera': { nombre: 'Doña Tránsito, professional mourner', esquela: 'She wept at three hundred funerals. Nobody is weeping at this one.' },
  'don Blas, relojero': { nombre: 'Don Blas, watchmaker', esquela: 'He was always ten minutes early. Today was no exception.' },
  'doña Engracia, modista': { nombre: 'Doña Engracia, dressmaker', esquela: 'She never delivered a dress on time. She will be punctual for her funeral.' },
  'don Cipriano, sereno': { nombre: 'Don Cipriano, night watchman', esquela: 'He opened every door in the neighbourhood, and described what he saw.' },
  'doña Brígida, suegra': { nombre: 'Doña Brígida, mother-in-law', esquela: 'She came to stay for a fortnight in 1874. She is leaving at last.' },
  'el marqués de Valdehueca, arruinado': { nombre: 'Lord Valdehueca, penniless marquess', esquela: 'He sold everything but the coat of arms. There were no offers.' },
  'don Primitivo, dentista': { nombre: 'Don Primitivo, dentist', esquela: 'He always said it would not hurt. Nobody ever believed him.' },
  'doña Obdulia, espiritista': { nombre: 'Doña Obdulia, spiritualist', esquela: 'She used to talk to the dead. Now she will have to listen.' },
  'don Rufino, cobrador de tranvía': { nombre: 'Don Rufino, tram conductor', esquela: 'He announced every stop but this one.' },
  'doña Filomena, cantante de zarzuela': { nombre: 'Doña Filomena, light opera singer', esquela: 'Her last high note broke two glasses and a friendship.' },
  'don Evaristo, político retirado': { nombre: 'Don Evaristo, retired politician', esquela: 'He kept only one promise: never to stand again.' },
  'doña Sinforosa, ama de huéspedes': { nombre: 'Doña Sinforosa, boarding-house keeper', esquela: 'She watered the broth and counted the chickpeas. One was missing.' },
  'don Perfecto, inspector de pesos y medidas': { nombre: 'Don Perfecto, inspector of weights and measures', esquela: 'He found fault with everything. Somebody found fault with him.' },
  'don Ceferino, pintor de retratos': { nombre: 'Don Ceferino, portrait painter', esquela: 'He flattered all his sitters but one.' },
  'doña Úrsula, maestra de urbanidad': { nombre: 'Doña Úrsula, teacher of etiquette', esquela: 'She had a rule for every occasion. For this one, none.' },
  'el capitán Olmedo, navegante': { nombre: 'Captain Olmedo, seafarer', esquela: 'He survived four shipwrecks. He did not survive Madrid, which has no sea.' },
  'don Gervasio, jugador de cartas': { nombre: 'Don Gervasio, card player', esquela: 'He always kept an ace up his sleeve. It was the wrong one.' },
  'doña Milagros, curandera': { nombre: 'Doña Milagros, healer', esquela: 'She healed with words. She did not get the last one.' },
  'don Teófilo, filósofo': { nombre: 'Don Teófilo, philosopher', esquela: 'He doubted everything. His supper, not quite enough.' },
  'doña Prudencia, domadora de leones': { nombre: 'Doña Prudencia, lion tamer', esquela: 'She put her head in the lion’s mouth a thousand times. Visitors, she trusted.' },
  'don Isidoro, corrector de imprenta': { nombre: 'Don Isidoro, proofreader', esquela: 'He died as he lived: pointing out a misprint.' },
  'doña Amparo, madrina de medio barrio': { nombre: 'Doña Amparo, godmother to half the street', esquela: 'She had fifty godchildren and only one will.' },
  'don Liborio, orador': { nombre: 'Don Liborio, public speaker', esquela: 'For forty years he promised to be brief. Today he managed it.' },
  'doña Cayetana, coleccionista de abanicos': { nombre: 'Doña Cayetana, collector of fans', esquela: 'She had three hundred fans and a single tongue. The tongue did the damage.' },
  'don Fermín, cartero': { nombre: 'Don Fermín, postman', esquela: 'He read the postcards before delivering them. One of them took offence.' },
  'doña Hortensia, florista': { nombre: 'Doña Hortensia, florist', esquela: 'She sold wreaths wholesale. Today she gets one free.' },
  'don Nemesio, padrino de duelos': { nombre: 'Don Nemesio, duelling second', esquela: 'He attended thirty duels without a scratch. He grew careless.' },
  'doña Leonor, escritora de folletines': { nombre: 'Doña Leonor, serial novelist', esquela: 'She killed off one character per instalment. This instalment was hers.' },
  'don Lucas, torero retirado': { nombre: 'Don Lucas, retired bullfighter', esquela: 'He gave up the bulls so as to die of old age. It was not a bad idea.' },
  'don Ambrosio, barbero': { nombre: 'Don Ambrosio, barber', esquela: 'He talked without pause, razor in hand. Nobody ever contradicted him.' },
  'doña Pura, vecina enterada': { nombre: 'Doña Pura, well-informed neighbour', esquela: 'She knew everything about everyone. It was too much for one person.' },
  'don Eleuterio, astrónomo': { nombre: 'Don Eleuterio, astronomer', esquela: 'He predicted three eclipses and the end of the world. He was half right.' },
  'don Baldomero, explorador': { nombre: 'Don Baldomero, explorer', esquela: 'He discovered a river that already had a name and an owner.' },
  'doña Visitación, visita de los jueves': { nombre: 'Doña Visitación, Thursday caller', esquela: 'She could never find the right moment to leave. Somebody found it for her.' },
  'don Macario, ajedrecista': { nombre: 'Don Macario, chess player', esquela: 'He could see ten moves ahead. It was the eleventh.' },
  'doña Paz, pleiteante': { nombre: 'Doña Paz, litigant', esquela: 'She had eleven lawsuits pending. All have been dismissed.' },
  'don Honorio, juez jubilado': { nombre: 'Don Honorio, retired judge', esquela: 'He passed a thousand sentences. There is no appeal against this one.' },
  'doña Consuelo, optimista': { nombre: 'Doña Consuelo, optimist', esquela: 'She used to say that the worst was over.' },
  'don Plácido, funcionario': { nombre: 'Don Plácido, civil servant', esquela: 'He put everything off until tomorrow. This time there was none.' },
  'doña Angustias, hipocondríaca': { nombre: 'Doña Angustias, hypochondriac', esquela: 'She had been warning everybody for forty years. She was right.' },
  'don Ovidio, traductor': { nombre: 'Don Ovidio, translator', esquela: 'He translated the classics. The classics never forgave him.' },
  'don Severo, censor': { nombre: 'Don Severo, censor', esquela: 'He crossed out everything he read. Today it is his turn.' },
  'doña Candelaria, actriz': { nombre: 'Doña Candelaria, actress', esquela: 'She had rehearsed this scene hundreds of times. Today she took no bow.' },
  'doña Rita, lotera': { nombre: 'Doña Rita, lottery seller', esquela: 'She handed out luck to everybody else. She kept none back.' },
  'don Zoilo, genealogista': { nombre: 'Don Zoilo, genealogist', esquela: 'He found a pirate grandfather for the wrong client.' },
  'don Pantaleón, prestidigitador': { nombre: 'Don Pantaleón, conjuror', esquela: 'He made a watch disappear in 1881. The owner never forgot.' },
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
    const i = originales[p.tipo].findIndex((x) => conColetilla(c, x, p.coletilla).texto === p.texto);
    const suya = traducidas[p.tipo][i];
    if (!suya) throw new Error(`No se encuentra la pista: ${p.texto}`);
    return { ...p, texto: conColetilla(reparto, suya, p.coletilla).texto };
  });
  return {
    ...c, ...reparto, pistas,
    victima: traducir(c.victima, DIFUNTOS),
    forense: pistaForense(reparto, c.forense.tipo, c.forense.revela),
  };
}
