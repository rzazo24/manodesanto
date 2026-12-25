/**
 * Personajes, venenos, lugares y víctimas. Todo lo que hay aquí lo ve el
 * jugador. Cambiar el orden o el número de entradas altera los casos ya jugados.
 */
/** Se turnan para no repetirse en 7 días: con menos de cuatro no siempre se puede. */
export type Coletillas = readonly [string, string, string, string];

export interface Sospechoso {
  nombre: string;
  ficha: string;
  anteojos: boolean;
  luto: boolean;
  zurdera: boolean;
  /** Coletillas para «no estuvo en…» y «no llevaba…». No pueden aportar datos:
   * ni rasgos, ni inocencia, ni dónde murió la víctima. Tienen que valer para
   * cualquier lugar y cualquier veneno. */
  rematesLugar: Coletillas;
  rematesVeneno: Coletillas;
}

export interface Veneno {
  /** Con artículo: «el arsénico». */
  nombre: string;
  ficha: string;
  enPolvo: boolean;
  /** Ningún síntoma se repite entre venenos. */
  sintomas: readonly [string, string, string];
}

export interface Lugar {
  /** Con artículo: «el patio». Siempre se usa con «en». */
  nombre: string;
  ficha: string;
  luzNatural: boolean;
}

export interface Victima {
  /** Con su oficio: «don Tadeo, notario». */
  nombre: string;
  /** No puede dar pistas: ni venenos, ni síntomas, ni lugares del caso. */
  esquela: string;
}

export const SOSPECHOSOS: readonly Sospechoso[] = [
  {
    nombre: 'don Anselmo',
    ficha: 'Boticario. Despacha remedios y, cuando no funcionan, pésames.',
    anteojos: true, luto: false, zurdera: false,
    rematesLugar: [
      'Cobra por desplazamiento y nadie le pagó.',
      'Preguntó si había clientes y perdió el interés.',
      'Allí nadie regatea, y así se aburre.',
      'No va donde no pueda colgar la lista de precios.',
    ],
    rematesVeneno: [
      'Ese lo vende; regalarlo, jamás.',
      'Ese lo tiene contado. Los clientes, no tanto.',
      'Ese no sale sin factura.',
      'Ese se lo guarda a los que pagan tarde.',
    ],
  },
  {
    nombre: 'doña Remedios',
    ficha: 'Viuda de tres maridos. El luto ya le sale a cuenta.',
    anteojos: false, luto: true, zurdera: false,
    rematesLugar: [
      'Con esas faldas habría barrido hasta las pruebas.',
      'Allí no conoció a ninguno de sus maridos.',
      'No pisa un sitio sin preguntar antes de quién se hereda.',
      'Tres veces viuda, y aún le dan miedo las corrientes.',
    ],
    rematesVeneno: [
      'Ese le trae recuerdos de su segundo marido.',
      'Ese no figura en ninguna de sus tres herencias.',
      'Con ese, el primero tardó demasiado.',
      'Ese no lo repite: se notaría la costumbre.',
    ],
  },
  {
    nombre: 'Casilda',
    ficha: 'Criada. Sabe qué manchas salen y cuáles conviene no mencionar.',
    anteojos: false, luto: false, zurdera: true,
    rematesLugar: [
      'Ese suelo no lo friega ni muerta.',
      'Por lo que le pagan, allí no entra.',
      'La última criada que limpió allí pidió la cuenta.',
      'Si la ven allí, le mandan algo.',
    ],
    rematesVeneno: [
      'Ese no quita las manchas.',
      'Ese no sirve ni para la plata.',
      'Ese se lo descuentan del sueldo.',
      'Las cucarachas de la casa se lo toman a broma.',
    ],
  },
  {
    nombre: 'doña Virtudes',
    ficha: 'Beata de misa diaria. Reza por sus enemigos, con nombre y fecha.',
    anteojos: true, luto: true, zurdera: false,
    rematesLugar: [
      'Solo entra donde haya alguien a quien criticar.',
      'Allí no se oye bien lo que dicen los vecinos.',
      'Su confesor le prohibió los sitios donde se divierte.',
      'No va a ninguna parte sin que la vean llegar.',
    ],
    rematesVeneno: [
      'Ese lo reserva para la Cuaresma.',
      'Ese no viene en el devocionario.',
      'Consultó al párroco y le recomendó otro.',
      'Ese lo considera un lujo, y el lujo es pecado.',
    ],
  },
  {
    nombre: 'don Práxedes',
    ficha: 'Prestamista. Fía a los vivos y cobra a los herederos.',
    anteojos: true, luto: false, zurdera: true,
    rematesLugar: [
      'No pisa sitio que no pueda embargar.',
      'Tasó el sitio de lejos y no valía el viaje.',
      'Allí no le debe dinero nadie, y se siente un extraño.',
      'Gastar suela sin cobrar intereses le parece un derroche.',
    ],
    rematesVeneno: [
      'Preguntó el precio y pidió otro más barato.',
      'Ese no se puede empeñar dos veces.',
      'Ese no da intereses.',
      'Se lo ofrecieron como aval y no lo aceptó.',
    ],
  },
  {
    nombre: 'sor Escolástica',
    ficha: 'Monja enfermera, de hábito blanco. Ningún paciente se le ha quejado dos veces.',
    anteojos: false, luto: false, zurdera: true,
    rematesLugar: [
      'Las monjas van de dos en dos y no encontró pareja.',
      'No va donde los enfermos puedan echar a correr.',
      'Para ir allí hay que pedir permiso, y luego perdón.',
      'La regla del convento no lo prohíbe, pero lo insinúa.',
    ],
    rematesVeneno: [
      'La superiora se lo tiene racionado.',
      'Ese no lo cubre la limosna.',
      'Con ese, los pacientes no dan ni las gracias.',
      'Hizo voto de pobreza, y ese es caro.',
    ],
  },
  {
    nombre: 'Baltasar',
    ficha: 'Sepulturero. Pregunta por la salud con interés profesional.',
    anteojos: false, luto: true, zurdera: true,
    rematesLugar: [
      'Allí no hay quien cave.',
      'Con la pala no le dejan pasar, y sin ella no va.',
      'A ese suelo no le ve futuro.',
      'Para su gusto, está poco hondo.',
    ],
    rematesVeneno: [
      'Ese le estropea el género.',
      'Ese le daría trabajo, y ya va retrasado.',
      'Ese no se lo recomienda ni a sus clientes.',
      'Ese mata la hierba, y luego se quejan los deudos.',
    ],
  },
  {
    nombre: 'don Fulgencio',
    ficha: 'Médico. Firma la defunción antes de la visita, por ir ganando tiempo.',
    anteojos: true, luto: false, zurdera: false,
    rematesLugar: [
      'No hace visitas sin cobrar antes.',
      'Allí no hay donde apoyar la minuta.',
      'Hay que ir a pie, y él se receta reposo.',
      'Nadie le garantizó la merienda.',
    ],
    rematesVeneno: [
      'Ese no sabe ni recetarlo, y ha recetado cosas peores.',
      'Ese no lo receta desde lo del alcalde.',
      'Ese viene en el segundo tomo, y él no pasó del primero.',
      'De ese no le queda ningún paciente que opine.',
    ],
  },
  {
    nombre: 'Eulalia',
    ficha: 'Cigarrera de Lavapiés. Fuma, jura y hereda, por ese orden.',
    anteojos: false, luto: true, zurdera: false,
    rematesLugar: [
      'Habría dejado ceniza: fuma como una locomotora.',
      'Allí no dejan jurar en voz alta.',
      'Trabaja a destajo y no pierde el jornal en paseos.',
      'No va donde no haya nada que heredar.',
    ],
    rematesVeneno: [
      'Con ese no hay quien líe un cigarro.',
      'Por ese no da ni una colilla.',
      'Le dedicó un juramento y lo dejó donde estaba.',
      'Ese no lo quieren ni en la fábrica, y en la fábrica hay de todo.',
    ],
  },
];

export const VENENOS: readonly Veneno[] = [
  {
    nombre: 'el arsénico', enPolvo: true,
    ficha: 'Un clásico de las herencias. No sabe a nada; la sopa de la suegra, tampoco.',
    sintomas: ['vómitos', 'dolor de vientre', 'aliento a ajo'],
  },
  {
    nombre: 'la belladona', enPolvo: true,
    ficha: 'Embellece la mirada. La última, sobre todo.',
    sintomas: ['pupilas dilatadas', 'boca seca', 'delirio'],
  },
  {
    nombre: 'la estricnina', enPolvo: true,
    ficha: 'Para ratas, zorros y cuñados.',
    sintomas: ['convulsiones', 'espalda arqueada', 'sonrisa forzada'],
  },
  {
    nombre: 'el láudano', enPolvo: false,
    ficha: 'Calma la tos, los nervios y, si se insiste, todo lo demás.',
    sintomas: ['pupilas como alfileres', 'sueño invencible', 'respiración lentísima'],
  },
  {
    nombre: 'el ácido prúsico', enPolvo: false,
    ficha: 'Rápido y sin molestias. Para el que lo sirve.',
    sintomas: ['aliento a almendras amargas', 'piel sonrosada', 'muerte fulminante'],
  },
  {
    nombre: 'la cicuta', enPolvo: false,
    ficha: 'La recomendaban los griegos. Ya no queda ninguno de aquellos.',
    sintomas: ['piernas paralizadas', 'frío que sube desde los pies', 'cabeza clara hasta el final'],
  },
  {
    nombre: 'la digital', enPolvo: true,
    ficha: 'Buena para el corazón, hasta que deja de serlo.',
    sintomas: ['pulso irregular', 'visión amarillenta', 'halos alrededor de las luces'],
  },
  {
    nombre: 'el acónito', enPolvo: false,
    ficha: 'Flor preciosa. Queda muy bien en la mesa y mejor en la corona.',
    sintomas: ['hormigueo en la lengua', 'cara entumecida', 'sudor frío'],
  },
  {
    nombre: 'el aceite fosforado', enPolvo: false,
    ficha: 'Ilumina al difunto por dentro. Ahorra en velas.',
    sintomas: ['aliento que brilla a oscuras', 'piel amarilla', 'quemazón en la garganta'],
  },
];

export const LUGARES: readonly Lugar[] = [
  { nombre: 'la rebotica', luzNatural: false, ficha: 'Donde se preparan las fórmulas y se rebajan los jarabes.' },
  { nombre: 'el sótano', luzNatural: false, ficha: 'Húmedo, silencioso y con sitio de sobra.' },
  { nombre: 'el patio', luzNatural: true, ficha: 'Con geranios bien abonados. Mejor no preguntar.' },
  { nombre: 'el desván', luzNatural: false, ficha: 'Guarda muebles viejos y algún pariente sin reclamar.' },
  { nombre: 'el portal', luzNatural: true, ficha: 'La portera lo ve todo y lo cuenta mejor.' },
  { nombre: 'la cocina', luzNatural: true, ficha: 'El caldo resucita a un muerto. Aún no ha habido suerte.' },
  { nombre: 'el oratorio', luzNatural: false, ficha: 'Para pedir perdón. Hay quien lo pide por adelantado.' },
  { nombre: 'la azotea', luzNatural: true, ficha: 'Buenas vistas y barandilla floja.' },
  { nombre: 'la alcoba', luzNatural: true, ficha: 'Donde se muere la gente decente.' },
];

export const VICTIMAS: readonly Victima[] = [
  { nombre: 'don Eufrasio, casero', esquela: 'Subía la renta cada vez que bajaba un ataúd.' },
  { nombre: 'doña Leocadia, tía rica', esquela: 'Llevaba veinte años anunciando su testamento. Alguien se cansó de esperar.' },
  { nombre: 'don Melquíades, crítico teatral', esquela: 'Deja una reseña a medias y a nadie con pena.' },
  { nombre: 'el coronel Barrientos, retirado', esquela: 'Sobrevivió a dos guerras y a ninguna merienda.' },
  { nombre: 'don Tadeo, notario', esquela: 'Dio fe de todo menos de lo suyo.' },
  { nombre: 'doña Gertrudis, casamentera', esquela: 'Unió a cuarenta parejas. Lo raro es que haya tardado tanto.' },
  { nombre: 'don Cosme, inventor de un tónico', esquela: 'Su tónico lo curaba todo. No le dio tiempo a probarlo.' },
  { nombre: 'Nicanor, organillero', esquela: 'Tocaba siempre la misma pieza. El barrio guarda un silencio agradecido.' },
  { nombre: 'don Hermógenes, maestro', esquela: 'Suspendió a medio barrio. El otro medio no iba a la escuela.' },
  { nombre: 'doña Casta, vidente', esquela: 'Vio venir muchas desgracias. Esta la pilló de espaldas.' },
  { nombre: 'don Saturnino, sastre', esquela: 'Tomó medidas a todo Madrid. Hoy se las toman a él.' },
  { nombre: 'don Abundio, invitado perpetuo', esquela: 'Repitió postre. No debió.' },
  { nombre: 'doña Petronila, profesora de piano', esquela: 'Enseñó paciencia a tres generaciones de vecinos. Piano, a ninguna.' },
  { nombre: 'don Leandro, poeta', esquela: 'Juraba que moriría de amor. Se le adelantaron.' },
  { nombre: 'doña Tránsito, plañidera', esquela: 'Lloró en trescientos entierros. En este no llora nadie.' },
  { nombre: 'don Blas, relojero', esquela: 'Siempre llegaba con diez minutos de adelanto. Hoy también.' },
  { nombre: 'doña Engracia, modista', esquela: 'Nunca entregó un vestido a tiempo. A su entierro llegará puntual.' },
  { nombre: 'don Cipriano, sereno', esquela: 'Abría todas las puertas del barrio y contaba lo que veía.' },
  { nombre: 'doña Brígida, suegra', esquela: 'Vino a pasar quince días en 1874. Por fin se marcha.' },
  { nombre: 'el marqués de Valdehueca, arruinado', esquela: 'Lo vendió todo menos el escudo. Nadie hizo oferta.' },
  { nombre: 'don Nemesio, padrino de duelos', esquela: 'Asistió a treinta duelos sin un rasguño. Se confió.' },
  { nombre: 'doña Obdulia, espiritista', esquela: 'Hablaba con los muertos. Ahora tendrá que escucharlos.' },
  { nombre: 'don Rufino, cobrador de tranvía', esquela: 'Avisaba de todas las paradas. De esta, no.' },
  { nombre: 'doña Filomena, cantante de zarzuela', esquela: 'Su último agudo rompió dos copas y una amistad.' },
  { nombre: 'don Evaristo, político retirado', esquela: 'Cumplió una sola promesa: la de no volver a presentarse.' },
  { nombre: 'doña Sinforosa, ama de huéspedes', esquela: 'Aguaba el caldo y contaba los garbanzos. Faltaba uno.' },
  { nombre: 'don Perfecto, inspector de pesos y medidas', esquela: 'Encontraba defectos en todo. Alguien se los encontró a él.' },
  { nombre: 'don Ceferino, pintor de retratos', esquela: 'Sacaba favorecido a todo el mundo, menos a uno.' },
  { nombre: 'doña Úrsula, maestra de urbanidad', esquela: 'Tenía una norma para cada ocasión. Para esta, ninguna.' },
  { nombre: 'el capitán Olmedo, navegante', esquela: 'Sobrevivió a cuatro naufragios. A Madrid, que no tiene mar, no.' },
  { nombre: 'don Gervasio, jugador de cartas', esquela: 'Guardaba siempre un as en la manga. No era el que hacía falta.' },
  { nombre: 'doña Milagros, curandera', esquela: 'Curaba de palabra. No tuvo la última.' },
  { nombre: 'don Teófilo, filósofo', esquela: 'Dudaba de todo. De la cena, no lo suficiente.' },
  { nombre: 'doña Prudencia, domadora de leones', esquela: 'Metió mil veces la cabeza en la boca del león. Se confió con las visitas.' },
  { nombre: 'don Isidoro, corrector de imprenta', esquela: 'Murió como vivió: señalando una errata.' },
  { nombre: 'doña Amparo, madrina de medio barrio', esquela: 'Tenía cincuenta ahijados y un solo testamento.' },
  { nombre: 'don Liborio, orador', esquela: 'Prometió ser breve durante cuarenta años. Hoy lo ha sido.' },
  { nombre: 'doña Cayetana, coleccionista de abanicos', esquela: 'Tenía trescientos abanicos y una sola lengua. Le bastaba.' },
  { nombre: 'don Fermín, cartero', esquela: 'Leía las postales antes de entregarlas. Una se lo tomó a mal.' },
  { nombre: 'doña Hortensia, florista', esquela: 'Vendía coronas al por mayor. Hoy se lleva una de balde.' },
  { nombre: 'don Primitivo, dentista', esquela: 'Decía siempre que no iba a doler. Nadie le creyó nunca.' },
  { nombre: 'doña Leonor, escritora de folletines', esquela: 'Mataba a un personaje por entrega. Esta entrega era la suya.' },
  { nombre: 'don Lucas, torero retirado', esquela: 'Dejó los toros para morir de viejo. No era mala idea.' },
  { nombre: 'don Ambrosio, barbero', esquela: 'Hablaba sin parar, navaja en mano. Nadie le llevó nunca la contraria.' },
  { nombre: 'doña Pura, vecina enterada', esquela: 'Lo sabía todo de todos. Era demasiado para una sola persona.' },
  { nombre: 'don Eleuterio, astrónomo', esquela: 'Predijo tres eclipses y el fin del mundo. Acertó a medias.' },
  { nombre: 'don Baldomero, explorador', esquela: 'Descubrió un río que ya tenía nombre y dueño.' },
  { nombre: 'doña Visitación, visita de los jueves', esquela: 'Nunca encontraba el momento de irse. Se lo han encontrado.' },
  { nombre: 'don Macario, ajedrecista', esquela: 'Veía venir diez jugadas. Fue la undécima.' },
  { nombre: 'doña Paz, pleiteante', esquela: 'Tenía once pleitos abiertos. Se archivan todos.' },
  { nombre: 'don Honorio, juez jubilado', esquela: 'Dictó mil sentencias. Esta no admite recurso.' },
  { nombre: 'doña Consuelo, optimista', esquela: 'Decía que lo peor ya había pasado.' },
  { nombre: 'don Plácido, funcionario', esquela: 'Lo dejaba todo para mañana. Por una vez, no ha habido.' },
  { nombre: 'doña Angustias, hipocondríaca', esquela: 'Llevaba cuarenta años avisando. Tenía razón.' },
  { nombre: 'don Ovidio, traductor', esquela: 'Tradujo a los clásicos. Los clásicos no lo han perdonado.' },
  { nombre: 'don Severo, censor', esquela: 'Tachaba todo lo que leía. Hoy lo tachan a él.' },
  { nombre: 'doña Candelaria, actriz', esquela: 'Ensayó esta escena cientos de veces. Hoy no ha salido a saludar.' },
  { nombre: 'doña Rita, lotera', esquela: 'Repartió la suerte entre los demás. No se guardó ninguna.' },
  { nombre: 'don Zoilo, genealogista', esquela: 'Le encontró un abuelo pirata a quien no debía.' },
  { nombre: 'don Pantaleón, prestidigitador', esquela: 'Hizo desaparecer un reloj en 1881. El dueño no lo olvidó.' },
];
