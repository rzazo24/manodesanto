/**
 * Todo lo que dice la interfaz, en cada idioma. Lo que cuenta un caso (nombres,
 * pistas, explicación) está en src/logica: lengua.ts y ingles.ts.
 */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

const ES = {
  /** El de la pestaña. Tiene que ser el mismo que en el HTML de cada idioma. */
  titulo: 'Mano de Santo',
  lema: 'Agítese antes de matar',
  /** Va bajo el lema: explica el nombre a quien no sabe español. */
  nota: '',
  casa: 'Botica de Madrid, 1890',
  aprender: 'Aprender a jugar',
  comoSeJuega: 'Cómo se juega',
  numeroDeCaso: (n: number) => `Caso n.º ${n}`,

  portada: {
    haFallecido: 'Ha fallecido ',
    reglas: [
      'Cada sospechoso llevaba un veneno distinto y estaba en un lugar distinto. Averigüe quién fue, con qué y dónde.',
      'Todas las pistas son ciertas. Toque una para tacharla cuando ya no le sirva.',
    ],
    abrir: 'Abrir el caso',
    /** Los dos de la primera vez. */
    aprenderPrimero: 'Aprender a jugar (2 minutos)',
    yaSabe: 'Ya sé jugar: abrir el caso',
    seguir: 'Seguir con el caso',
    repasar: 'Repasar el caso',
    sinResolver: 'Caso cerrado sin resolver.',
    proximo: 'El próximo, a medianoche.',
    noGuarda: 'Este navegador no deja guardar: si cierra la página, se pierde la partida.',
  },

  espera: {
    fecha: 'es-ES',
    abrimos: (dia: string) => `Abrimos el ${dia}`,
    queEs: 'Cada día, un cadáver, tres sospechosos y un veneno. Todo se deduce; nada se adivina.',
    faltan: (dias: number) => (dias === 1 ? 'Es mañana. Vaya haciendo testamento.' : `Faltan ${dias} días. Le da tiempo a hacer testamento.`),
    avisar: 'Avisar a alguien',
    invitacion: (dia: string) => `Mano de Santo abre el ${dia}: un envenenamiento al día en una botica de 1890. Agítese antes de matar 💀`,
  },

  /** Casos fijos para practicar. Ni número de caso ni racha. */
  ensayos: {
    titulo: 'Ensayos',
    queSon: 'Tres casos fáciles para coger el pulso. No cuentan para la racha.',
    conTutorial: 'Primero, el tutorial. Después, tres casos fáciles para coger el pulso, que no cuentan para la racha.',
    jugar: 'Jugar un ensayo',
    yaSabe: 'Ya sé jugar: ir a los ensayos',
    nombre: (n: number) => `Ensayo ${n}`,
    aMedias: 'a medias',
    resuelto: (tiempo: string) => `resuelto en ${tiempo}`,
    sinResolver: 'sin resolver',
    volver: 'Volver',
    salir: 'Salir',
    salirLargo: 'Salir del ensayo',
    avisoRendirse: 'Es un ensayo: ver la solución no le cuesta nada. Fallar, tampoco.',
    rendido: 'Para eso están los ensayos: aquí no hay racha que perder.',
    abrir: (n: number) => `Abrir el ensayo ${n}`,
    ultimo: 'No quedan más ensayos. Ya puede ejercer.',
    compartir: (n: number, tiempo: string) => `ensayo ${n}: resuelto en ${tiempo}`,
  },

  mesa: {
    secciones: 'Secciones del caso',
    pistas: 'Pistas',
    fichas: 'Fichas',
    acusar: 'Acusar',
    forense: 'Informe forense. ',
  },

  cuadricula: {
    nombre: 'Cuadrícula',
    grupo: 'Cuadrícula de deducción',
    deshacer: 'Deshacer',
    borrar: 'Borrar todo',
    estados: { vacia: 'vacía', no: 'no', si: 'sí', heredada: 'no, descartada por un sí' },
    descartada: (hecho: string) => `Descartada: ya ha marcado que ${hecho}.`,
  },

  fichas: {
    venenos: 'Venenos',
    sospechosos: 'Sospechosos',
    lugares: 'Lugares',
    victima: 'La víctima',
    sintomas: 'Síntomas: ',
    lista: ([x, y, z]: readonly [string, string, string]) => `${x}, ${y} y ${z}.`,
    polvo: 'En polvo',
    liquido: 'Líquido',
    anteojos: 'Gasta anteojos',
    luto: 'Viste de luto',
    zurda: 'Mano zurda',
    diestra: 'Mano diestra',
    conLuz: 'Con luz natural',
    sinLuz: 'Sin luz natural',
  },

  acusar: {
    marcas: 'Sus ✓',
    sinMarcas: 'Aún no ha puesto ninguno en la cuadrícula.',
    quien: '¿Quién fue?',
    veneno: '¿Con qué veneno?',
    lugar: '¿Dónde?',
    falta: 'Falta elegir. Una acusación lleva persona, veneno y lugar.',
    negativas: [
      'El juez bosteza. Algo de la acusación no encaja.',
      'El juez pide pruebas, no corazonadas. Algo sigue sin encajar.',
      'El juez mira el reloj. Repase las pistas: algo falla.',
    ],
    repetida: 'Eso ya se lo dijo al juez.',
    verSolucion: 'Ver la solución',
    confirmar: 'Confirmar',
    siVer: 'Sí, ver la solución',
    seguir: 'Seguir intentándolo',
    pierdeRacha: (dias: string) => `Si ve la solución, pierde su racha de ${dias}. Fallar, en cambio, no cuesta nada.`,
    noCuenta: 'Si ve la solución, el caso no contará para la racha. Fallar, en cambio, no cuesta nada.',
  },

  final: {
    resuelto: 'Caso resuelto',
    solucion: 'La solución',
    comoSeDeduce: 'Cómo se deduce',
    losTres: 'Los tres, en su sitio',
    rendido: 'Hoy la racha se queda a cero. Mañana habrá otro muerto y otra oportunidad.',
    casoNuevo: 'Ya hay caso nuevo: abrirlo',
    proximo: 'El próximo caso llega a medianoche, hora de Madrid.',
    dias: (n: number) => plural(n, 'día', 'días'),
    racha: (dias: string) => `Racha: ${dias}.`,
    laMejor: (dias: string) => ` La mejor, ${dias}.`,
    suMejor: (dias: string) => `Su mejor racha: ${dias}.`,
  },

  compartir: {
    boton: 'Compartir',
    resumen: (tiempo: string, fallos: number) =>
      `resuelto en ${tiempo}, ${fallos === 0 ? 'a la primera' : `con ${plural(fallos, 'acusación fallida', 'acusaciones fallidas')}`}`,
    copiado: 'Copiado. Péguelo donde quiera.',
    noCopiado: (texto: string) => `No se ha podido copiar. El texto es: ${texto}`,
  },

  instalar: {
    boton: 'Instalar',
    enIOS: 'Pulse Compartir en el navegador y elija «Añadir a pantalla de inicio». Una vez instalado, el juego lleva su propia racha, aparte de la de aquí.',
  },

  tutorial: {
    nombre: 'Tutorial',
    siguiente: 'Siguiente',
    salir: 'Salir',
    terminar: 'Terminar',
    abrirHoy: 'Abrir el caso de hoy',
    paso: (n: number, total: number) => `Paso ${n} de ${total}`,
    pista: 'Pista. ',
    sintomas: 'La última pista señala el veneno por sus síntomas; otros días dirá dónde murió la víctima. Los síntomas están en las fichas:',
    queVeneno: '¿Qué veneno fue?',
    otroVeneno: 'Esos síntomas no cuadran. Compárelos con el informe.',
    quien: 'Es la belladona. Mire la cuadrícula: ¿quién la llevaba?',
    otraPersona: 'Busque el ✓ en la columna de la belladona.',
    remate: ' Cuarto marido no habrá.',
    antesDeEjercer: 'Antes de ejercer',
    consejos: [
      ['Nunca hay que adivinar. ', 'Todas las pistas son ciertas y siempre bastan.'],
      ['«Una de dos». ', 'Se cumple una opción y solo una. Cuando descarte la primera, la segunda es ✓, y al revés.'],
      ['«Tres personas distintas». ', 'Ninguna coincide con otra: son tres ✗ de una vez.'],
      ['Luto, anteojos, mano zurda, polvo, luz natural. ', 'Cuando una pista hable de esto, mire las fichas.'],
      ['Las pistas se tachan. ', 'Toque una cuando ya no le sirva. Si se arrepiente, tóquela otra vez.'],
      ['Deshacer ', 'devuelve cualquier descuido, incluido un «Borrar todo».'],
    ],
    /** Uno por paso, en el orden de tutorial-pasos.ts. */
    pasos: [
      {
        pista: 'Quien llevaba el arsénico estaba en el patio.',
        texto: 'Un toque pone ✗ y otro, ✓. Toque dos veces la casilla iluminada, donde se cruzan el patio y el arsénico.',
        logro: 'Al poner ✓, el resto de su fila y de su columna se tacha solo: ni otro veneno en el patio ni el arsénico en otro lugar.',
      },
      {
        pista: 'Casilda no estuvo en el patio ni llevaba la belladona.',
        texto: 'Una pista puede dar dos datos. Ponga ✗ en las dos casillas.',
        logro: 'Dos datos anotados. Ahora viene lo bueno: juntarlos con lo que ya sabía.',
      },
      {
        pista: '',
        texto: 'El arsénico estaba en el patio, y Casilda no. Luego Casilda no llevaba el arsénico: póngale ✗.',
        logro: 'Ninguna pista lo decía. Cruzar dos datos es la mitad del oficio.',
      },
      {
        pista: '',
        texto: 'Casilda no llevaba ni el arsénico ni la belladona. Solo le queda un veneno: póngale ✓.',
        logro: 'La otra mitad del oficio: con dos ✗ en una línea, lo que queda es ✓.',
      },
      {
        pista: 'La estricnina no estuvo en el sótano.',
        texto: 'Ponga ✗ y mire la columna de la estricnina: solo queda un lugar para ella. Y otro para la belladona.',
        logro: 'Cada veneno ya tiene su lugar. Falta saber quién andaba con cada uno.',
      },
      {
        pista: 'Doña Remedios no estuvo en el patio.',
        texto: 'Póngale ✗. Como Casilda tampoco estuvo, en el patio solo pudo estar una persona: márquela con ✓.',
        logro: 'Ya no quedan pistas por leer, y aún faltan casillas. No hacen falta más: sale todo de lo que hay.',
      },
      {
        pista: '',
        texto: 'Remate usted. Casilda llevaba la estricnina: ¿dónde estaba? ¿Qué lugar le queda a doña Remedios? ¿Y qué veneno a cada uno? Ponga ✓ en las cuatro.',
        logro: 'Cuadrícula completa, y sin una sola corazonada.',
      },
    ],
  },
};

export type Textos = typeof ES;

const EN: Textos = {
  titulo: 'Mano de Santo: a poisoning a day in Madrid, 1890',
  lema: 'Shake well before killing',
  nota: 'Mano de santo: Spanish for a cure that works like magic. This one works too well.',
  casa: 'An apothecary’s shop in Madrid, 1890',
  aprender: 'Learn to play',
  comoSeJuega: 'How to play',
  numeroDeCaso: (n) => `Case no. ${n}`,

  portada: {
    haFallecido: 'The death is announced of ',
    reglas: [
      'Each suspect had a different poison and was in a different place. Find out who did it, with what and where.',
      'All the clues are true. Tap one to cross it out when you are done with it.',
    ],
    abrir: 'Open the case',
    aprenderPrimero: 'Learn to play (2 minutes)',
    yaSabe: 'I know how to play: open the case',
    seguir: 'Resume the case',
    repasar: 'Review the case',
    sinResolver: 'Case closed, unsolved.',
    proximo: 'The next one, at midnight in Madrid.',
    noGuarda: 'This browser does not allow saving: if you close the page, your progress is lost.',
  },

  espera: {
    fecha: 'en-GB',
    abrimos: (dia) => `We open on ${dia}`,
    queEs: 'Every day, one corpse, three suspects and a poison. Everything can be deduced; nothing is guesswork.',
    faltan: (dias) => (dias === 1 ? 'That is tomorrow. Do see to your will.' : `${dias} days to go. Time enough to make a will.`),
    avisar: 'Warn somebody',
    invitacion: (dia) => `Mano de Santo opens on ${dia}: a poisoning a day in an 1890 apothecary’s shop. Shake well before killing 💀`,
  },

  ensayos: {
    titulo: 'Practice cases',
    queSon: 'Three easy cases to get your hand in. They do not count towards your streak.',
    conTutorial: 'First, the tutorial. Then, three easy cases to get your hand in, which do not count towards your streak.',
    jugar: 'Play a practice case',
    yaSabe: 'I know how to play: try a practice case',
    nombre: (n) => `Practice case ${n}`,
    aMedias: 'in progress',
    resuelto: (tiempo) => `solved in ${tiempo}`,
    sinResolver: 'unsolved',
    volver: 'Back',
    salir: 'Leave',
    salirLargo: 'Leave the practice case',
    avisoRendirse: 'This is only practice: seeing the solution costs you nothing. Nor does a wrong accusation.',
    rendido: 'That is what practice is for: there is no streak to lose here.',
    abrir: (n) => `Open practice case ${n}`,
    ultimo: 'There are no more practice cases. You are ready to practise.',
    compartir: (n, tiempo) => `practice case ${n}: solved in ${tiempo}`,
  },

  mesa: {
    secciones: 'Sections of the case',
    pistas: 'Clues',
    fichas: 'Files',
    acusar: 'Accuse',
    forense: 'Coroner’s report. ',
  },

  cuadricula: {
    nombre: 'Grid',
    grupo: 'Deduction grid',
    deshacer: 'Undo',
    borrar: 'Clear all',
    estados: { vacia: 'empty', no: 'no', si: 'yes', heredada: 'no, ruled out by a yes' },
    descartada: (hecho) => `Ruled out: you have already marked that ${hecho}.`,
  },

  fichas: {
    venenos: 'Poisons',
    sospechosos: 'Suspects',
    lugares: 'Places',
    victima: 'The victim',
    sintomas: 'Symptoms: ',
    lista: ([x, y, z]) => `${x}, ${y} and ${z}.`,
    polvo: 'Powder',
    liquido: 'Liquid',
    anteojos: 'Wears spectacles',
    luto: 'In mourning',
    zurda: 'Left-handed',
    diestra: 'Right-handed',
    conLuz: 'Natural light',
    sinLuz: 'No natural light',
  },

  acusar: {
    marcas: 'Your ✓',
    sinMarcas: 'You have not placed any on the grid yet.',
    quien: 'Who did it?',
    veneno: 'With which poison?',
    lugar: 'Where?',
    falta: 'Something is missing. An accusation needs a person, a poison and a place.',
    negativas: [
      'The judge yawns. Something in the accusation does not fit.',
      'The judge wants evidence, not hunches. Something still does not fit.',
      'The judge looks at the clock. Go over the clues: something is wrong.',
    ],
    repetida: 'You already told the judge that.',
    verSolucion: 'See the solution',
    confirmar: 'Confirm',
    siVer: 'Yes, show me the solution',
    seguir: 'Keep trying',
    pierdeRacha: (dias) => `If you see the solution, you lose your streak of ${dias}. A wrong accusation, on the other hand, costs nothing.`,
    noCuenta: 'If you see the solution, this case will not count towards your streak. A wrong accusation, on the other hand, costs nothing.',
  },

  final: {
    resuelto: 'Case solved',
    solucion: 'The solution',
    comoSeDeduce: 'How to deduce it',
    losTres: 'All three, in their places',
    rendido: 'Today your streak goes back to zero. Tomorrow there will be another corpse and another chance.',
    casoNuevo: 'There is a new case: open it',
    proximo: 'The next case arrives at midnight, Madrid time.',
    dias: (n) => plural(n, 'day', 'days'),
    racha: (dias) => `Streak: ${dias}.`,
    laMejor: (dias) => ` Best: ${dias}.`,
    suMejor: (dias) => `Your best streak: ${dias}.`,
  },

  compartir: {
    boton: 'Share',
    resumen: (tiempo, fallos) =>
      `solved in ${tiempo}, ${fallos === 0 ? 'at the first attempt' : `with ${plural(fallos, 'failed accusation', 'failed accusations')}`}`,
    copiado: 'Copied. Paste it wherever you like.',
    noCopiado: (texto) => `It could not be copied. The text is: ${texto}`,
  },

  instalar: {
    boton: 'Install',
    enIOS: 'Tap Share in your browser and choose “Add to Home Screen”. Once installed, the game keeps its own streak, separate from this one.',
  },

  tutorial: {
    nombre: 'Tutorial',
    siguiente: 'Next',
    salir: 'Leave',
    terminar: 'Finish',
    abrirHoy: 'Open today’s case',
    paso: (n, total) => `Step ${n} of ${total}`,
    pista: 'Clue. ',
    sintomas: 'The last clue points to the poison by its symptoms; on other days it will say where the victim died. The symptoms are in the files:',
    queVeneno: 'Which poison was it?',
    otroVeneno: 'Those symptoms do not match. Compare them with the report.',
    quien: 'It is belladonna. Look at the grid: who was carrying it?',
    otraPersona: 'Look for the ✓ in the belladonna column.',
    remate: ' There will be no fourth husband.',
    antesDeEjercer: 'Before you start practising',
    consejos: [
      ['You never have to guess. ', 'All the clues are true, and they are always enough.'],
      ['“One or the other”. ', 'One option is true, and only one. Once you rule out the first, the second is ✓, and vice versa.'],
      ['“Three different people”. ', 'None of them is any of the others: that is three ✗ at once.'],
      ['Mourning, spectacles, left hand, powder, natural light. ', 'When a clue mentions these, look at the files.'],
      ['Clues can be crossed out. ', 'Tap one when you are done with it. If you change your mind, tap it again.'],
      ['Undo ', 'brings back any slip, even a “Clear all”.'],
    ],
    pasos: [
      {
        pista: 'The person carrying arsenic was in the courtyard.',
        texto: 'One tap gives ✗; another, ✓. Tap the highlighted square twice, where the courtyard and arsenic meet.',
        logro: 'When you place a ✓, the rest of its row and column is crossed out for you: no other poison in the courtyard, and no arsenic anywhere else.',
      },
      {
        pista: 'Casilda was neither in the courtyard nor carrying belladonna.',
        texto: 'One clue can give you two facts. Put ✗ in both squares.',
        logro: 'Two facts noted. Now for the good part: putting them together with what you already knew.',
      },
      {
        pista: '',
        texto: 'The arsenic was in the courtyard, and Casilda was not. So Casilda was not carrying arsenic: give it a ✗.',
        logro: 'No clue told you that. Crossing two facts is half the trade.',
      },
      {
        pista: '',
        texto: 'Casilda was carrying neither arsenic nor belladonna. Only one poison is left for her: give it a ✓.',
        logro: 'The other half of the trade: with two ✗ in a line, whatever is left is ✓.',
      },
      {
        pista: 'There was no strychnine in the cellar.',
        texto: 'Place the ✗ and look at the strychnine column: only one place is left for it. And one for belladonna.',
        logro: 'Every poison now has its place. What remains is who was carrying each one.',
      },
      {
        pista: 'Doña Remedios was not in the courtyard.',
        texto: 'Give it a ✗. Casilda was not there either, so only one person can have been in the courtyard: mark them with ✓.',
        logro: 'There are no clues left to read, and still some squares to fill. You need no more: everything follows from what you have.',
      },
      {
        pista: '',
        texto: 'Finish it off yourself. Casilda was carrying strychnine: where was she? Which place is left for Doña Remedios? And which poison for each of the others? Place all four ✓.',
        logro: 'A complete grid, and not a single hunch.',
      },
    ],
  },
};

export const TEXTOS = { es: ES, en: EN };
