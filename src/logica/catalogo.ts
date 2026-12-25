/**
 * Personajes, venenos, lugares y víctimas. Todo lo que hay aquí lo ve el
 * jugador. Cambiar el orden o el número de entradas altera los casos ya jugados.
 */
export interface Sospechoso {
  nombre: string;
  ficha: string;
  anteojos: boolean;
  luto: boolean;
  zurdera: boolean;
  /** Remates para «no estuvo en…» y «no llevaba…». No pueden aportar
   * datos: ni insinuar inocencia, ni dónde murió la víctima. */
  remateLugar: string;
  remateVeneno: string;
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
  nombre: string;
  esquela: string;
}

export const SOSPECHOSOS: readonly Sospechoso[] = [
  {
    nombre: 'don Anselmo',
    ficha: 'Boticario. Despacha remedios y, cuando no funcionan, pésames.',
    anteojos: true, luto: false, zurdera: false,
    remateLugar: 'Cobra por desplazamiento y nadie le pagó.',
    remateVeneno: 'Ese lo vende; regalarlo, jamás.',
  },
  {
    nombre: 'doña Remedios',
    ficha: 'Viuda de tres maridos. El luto ya le sale a cuenta.',
    anteojos: false, luto: true, zurdera: false,
    remateLugar: 'Con esas faldas habría barrido hasta las pruebas.',
    remateVeneno: 'Ese le trae recuerdos de su segundo marido.',
  },
  {
    nombre: 'Casilda',
    ficha: 'Criada. Sabe qué manchas salen y cuáles conviene no mencionar.',
    anteojos: false, luto: false, zurdera: true,
    remateLugar: 'Ese suelo no lo friega ni muerta.',
    remateVeneno: 'Ese no quita las manchas.',
  },
  {
    nombre: 'doña Virtudes',
    ficha: 'Beata de misa diaria. Reza por sus enemigos, con nombre y fecha.',
    anteojos: true, luto: true, zurdera: false,
    remateLugar: 'Solo entra donde haya alguien a quien criticar.',
    remateVeneno: 'Ese lo reserva para la Cuaresma.',
  },
  {
    nombre: 'don Práxedes',
    ficha: 'Prestamista. Fía a los vivos y cobra a los herederos.',
    anteojos: true, luto: false, zurdera: true,
    remateLugar: 'No pisa sitio que no pueda embargar.',
    remateVeneno: 'Preguntó el precio y pidió otro más barato.',
  },
  {
    nombre: 'sor Escolástica',
    ficha: 'Monja enfermera, de hábito blanco. Ningún paciente se le ha quejado dos veces.',
    anteojos: false, luto: false, zurdera: true,
    remateLugar: 'Las monjas van de dos en dos y no encontró pareja.',
    remateVeneno: 'La superiora se lo tiene racionado.',
  },
  {
    nombre: 'Baltasar',
    ficha: 'Sepulturero. Pregunta por la salud con interés profesional.',
    anteojos: false, luto: true, zurdera: true,
    remateLugar: 'Allí no hay quien cave.',
    remateVeneno: 'Ese le estropea el género.',
  },
  {
    nombre: 'don Fulgencio',
    ficha: 'Médico. Firma la defunción antes de la visita, por ir ganando tiempo.',
    anteojos: true, luto: false, zurdera: false,
    remateLugar: 'No hace visitas sin cobrar antes.',
    remateVeneno: 'Ese no sabe ni recetarlo, y ha recetado cosas peores.',
  },
  {
    nombre: 'Eulalia',
    ficha: 'Cigarrera de Lavapiés. Fuma, jura y hereda, por ese orden.',
    anteojos: false, luto: true, zurdera: false,
    remateLugar: 'Habría dejado ceniza: fuma como una locomotora.',
    remateVeneno: 'Con ese no hay quien líe un cigarro.',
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
];
