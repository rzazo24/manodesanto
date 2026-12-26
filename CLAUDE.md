# Mano de Santo

Juego diario de deducción en español, con versión inglesa. Lema: **«Agítese antes de matar»**.
Ambientación: una botica de Madrid en 1890, con humor negro.

## Fases (no saltárselas)

1. **Fase 1: solo lógica, sin interfaz.** Termina enseñando 3 casos en texto. Ahí se para.
2. **Fase 2: interfaz.** No se empieza, ni se adelanta código suyo, hasta que el usuario apruebe la fase 1 de forma explícita.

Estado actual: **fases 1 y 2 terminadas y publicadas en https://manodesanto.vercel.app desde el 25 de diciembre de 2026.** Cada subida a `main` se publica sola. El juego se estrena el 1 de enero de 2027. **Los casos están congelados desde el 26 de diciembre de 2026 (etiqueta `v1.0`)**: ver «Casos congelados». Actualiza esta línea al cambiar de fase.

## Stack

- Vite + TypeScript estricto. Sin backend. Despliegue estático en Vercel.
- Repo: https://github.com/rzazo24/manodesanto
- Instalable (PWA) y jugable sin conexión, sin paquetes: `public/manifest.webmanifest`, y `src/sw.js`, que `vite.config.ts` completa al compilar. Con conexión manda siempre la red. En desarrollo no se registra. El botón «Instalar» de la portada (`src/ui/instalar.ts`) solo sale donde sirve.
- Visitas con Vercel Analytics: un script de la propia web, sin paquete, que `vite.config.ts` añade solo en producción. No se le mandan datos de la partida.
- Antes de añadir una dependencia de ejecución, pregunta.

## Reglas del caso

- 3 sospechosos, 3 venenos y 3 lugares. Sin repetir: a cada sospechoso le corresponden un veneno y un lugar distintos.
- Un único culpable. La acusación es sospechoso + veneno + lugar.
- El mismo caso para todo el mundo según la fecha de **Europe/Madrid**, nunca la hora local ni UTC.
- Solución única garantizada.
- El caso se resuelve entero con deducciones humanas. Si obliga a probar hipótesis («supongamos que…»), se descarta.
- Caso #1: 1 de enero de 2027. Ya no se puede cambiar.

## Reglas de dificultad

- 4 pistas lógicas más 1 forense, siempre.
- Como máximo una pista que dé una ✓ directa: la que, aplicada sola a una cuadrícula vacía, ya coloca un ✓.
- Se resuelve encadenando deducciones, sin probar hipótesis. Encadenar es cruzar cuadrículas: si dos de las tres se completan por separado, el caso se descarta.
- Ningún subconjunto de 2 pistas lógicas más la forense puede determinar al culpable. Se comprueba por fuerza bruta.
- Tampoco vale una ✓ directa partida en dos pistas («X no estuvo en A» y «X no estuvo en B»), tampoco si alguna es doble («X no estuvo en A ni llevaba C»). «Tres personas distintas» y «una de dos» no cuentan para esto.
- Como mucho 5 tandas de deducción (una tanda es todo lo que se puede deducir a la vez).
- Como mucho una pista «una de dos» y una de «tres personas distintas» por caso.
- Ninguna pista redundante, ni entera ni a medias: al quitar cualquier dato de cualquier pista tiene que haber más de una solución.
- La pista forense alterna según el número de caso: impar, **síntomas** (revelan el veneno); par, **lugar de la muerte**.
- **Primera semana, más suave**, además de todo lo anterior: casos 1 a 3, 3 tandas justas y una pista con ✓ directa; casos 4 a 7, 4 tandas como mucho. El caso 1 va sin «una de dos», sin «tres personas distintas» y sin pistas de rasgos: a las fichas solo obligan sus síntomas.
- La referencia de dificultad es el caso de Anselmo, Remedios y Casilda, en `tests/referencia.test.ts`.

## Ensayos

- Tres casos fijos en `src/logica/ensayos.ts`, «Ensayo 1, 2 y 3» (en inglés, «Practice case»). No salen del generador ni de la semilla: su solución es pública.
- Cumplen las reglas de dificultad, pero con 3 o 4 tandas. Tienen víctima propia, fuera de las 60, y ninguno puede coincidir con un caso diario. Lo vigilan `tests/ensayos.test.ts` y `tests/mil-fechas.test.ts`.
- Usan la misma pantalla que el caso del día: `src/ui/mesa.ts`. Sin número de caso ni racha, y cada uno guarda su progreso en su propia clave: nunca tocan la partida del día.
- Antes del estreno, en el cartel manda el tutorial, con «Ya sé jugar: ir a los ensayos» de segundo; una vez terminado, manda «Jugar un ensayo» y el tutorial va de segundo. Desde el estreno están en «Cómo se juega», y en «Aprender a jugar» de la portada salvo la primera vez, que va directo al tutorial.
- Se comparten con este formato, sin fallos: `Mano de Santo, ensayo 1: resuelto en 3:40 💀` y `Mano de Santo, practice case 1: solved in 3:40 💀`.

## Variedad

- **Firma**: tipos de pista más orden de deducción por tandas, sin nombres. **Apertura**: dónde sale el primer ✓ y si lo regala una pista. Están en `src/logica/firma.ts`.
- Ni la firma ni la apertura se repiten en días consecutivos. La apertura de cada día sale de un calendario por bloques, sin generar el caso de la víspera. La primera semana tiene el suyo: sin ✓ directa, abrir por una sola cuadrícula cuesta siempre 5 tandas.
- **Víctimas**: 60, en rotación fija; ninguna repite en 60 días. La esquela no puede dar pistas: ni venenos, ni síntomas, ni lugares, ni rasgos.
- **Coletillas** (el remate de «no estuvo en…» y «no llevaba…»): cuatro por sospechoso y tipo, por turnos; ninguna repite en 7 días. El turno se saca de los días anteriores, después de generar el caso: no toca ni el sorteo ni la solución. Los turnos del caso 8 en adelante se cuentan sobre la primera semana sin suavizar, que nadie juega: no quitar ese cálculo o cambiarán. Valen para cualquier lugar o veneno y no aportan datos.
- En 365 días: más de 200 firmas y ninguna por encima del 5 %. Si la firma o la apertura más común supera el 20 %, parar y avisar.

## Reglas del código de lógica

- La lógica es pura: no toca DOM, `localStorage`, red ni reloj. La fecha entra como parámetro.
- Prohibido `Math.random()`. Solo el generador con semilla del proyecto, con operaciones enteras para que dé lo mismo en cualquier navegador.
- El solver humano y la comprobación de solución única son implementaciones independientes: una vigila a la otra.
- El solver devuelve los pasos que ha dado, no solo el resultado. La explicación del caso sale de esos pasos.

## Comandos

- `npm run dev`: el juego en este ordenador. `npm run movil`: también desde la red local, en el puerto 5173.
- Solo en desarrollo: `?dia=2027-01-02` simula otro día y `?cero` borra lo guardado.
- `npm run build`: comprueba tipos y genera `dist/`.
- `npm test`: todos los tests.
- `npm run tipos`: comprobación de tipos.
- `npm run casos:reales -- 2027-01-01 3`: lo mismo con la semilla real. Destripa el juego.
- `npm run casos -- 2027-01-01 3`: imprime 3 casos de prueba en texto desde esa fecha, con solución y pasos.

## Semilla secreta

- El repo es público; los casos de verdad salen de `VITE_SEMILLA`, que vive en `.env.local` y en Vercel. **Nunca** se escribe en el repo, en un commit, en un test ni en una respuesta.
- `SEMILLA_DE_PRUEBA` es pública y solo vale para tests y desarrollo. `tests/casos-fijados.txt` usa esa: no son los casos del juego.
- Sin `VITE_SEMILLA` la compilación falla a propósito.
- Tras publicar, la semilla no se puede cambiar ni perder: cambiarían todos los casos.
- Límite conocido: sin backend, la semilla viaja dentro del JavaScript de la web.

## Casos congelados (desde la v1.0)

- No se cambia el generador ni los casos sin que el usuario lo pida expresamente. Si otra tarea lo exige, se para y se pregunta antes.
- Un caso ya jugado no puede cambiar. Tocar textos, catálogos, orden de las listas o generador altera casos.
- Si el usuario pide un cambio tras el estreno (1 de enero de 2027), el del generador o de los catálogos se aplica **solo a fechas futuras**: se conserva intacta la versión anterior y se elige versión según la fecha del caso.
- `tests/casos-fijados.txt` guarda 60 días de la semilla de prueba, para detectar cambios del generador. Si falla, sobra el cambio, no el archivo. Solo se regenera si el usuario pide expresamente cambiar casos antes del estreno; después, nunca.

## Tests obligatorios

- El caso de referencia (Anselmo, Remedios, Casilda), con su solución y las reglas de dificultad.
- El caso de Virtudes, Práxedes y Escolástica: solo como segundo test de solución única. Da dos ✓ directas, así que no vale como referencia de dificultad.
- 1.000 fechas seguidas: solución única, resoluble sin hipótesis, sin pistas redundantes y reproducible.
- 60 días fijados con la semilla de prueba.
- No se relaja un test para que pase: se arregla el generador.

## Textos

- El original es el español de España, con ortografía cuidada. Todo lo que ve el jugador está también en inglés británico (ver «Idiomas»).
- Textos y personajes originales. Nada copiado ni calcado de otros juegos, y sin personas reales.
- Humor negro seco, de esquela y prospecto. La gracia nunca puede volver ambigua una pista: la lógica manda sobre el chiste.
- Coherencia con 1890: ni objetos, ni marcas, ni expresiones posteriores.

## Idiomas

- El caso se genera siempre en español. `src/logica/ingles.ts` lo vuelve a contar sin tocar datos, solución ni pasos: el inglés nunca puede cambiar un caso.
- La redacción de pistas y explicaciones está en `src/logica/lengua.ts` (español) e `ingles.ts`; la interfaz, en `src/ui/textos.ts`. Ningún texto visible va suelto en otro archivo.
- Texto nuevo en español, texto nuevo en inglés: sin él no compila o falla `tests/ingles.test.ts`, que además lee las pistas inglesas y comprueba que dicen lo mismo.
- El inglés se adapta, no se calca: el mismo humor seco, y ninguna pista ambigua. Los nombres propios no se traducen.
- Cada idioma tiene su dirección, `/` y `/en/`: es el mismo juego, con la misma partida, racha y copia sin conexión. `en/index.html` solo cambia los textos de la cabecera; lo vigila `tests/paginas.test.ts`. La imagen inglesa es `public/compartir-en.jpg`.
- `/en/` abre siempre en inglés, sin cambiar lo que el jugador tenga elegido. Al cambiar de idioma, cambia la dirección.
- Bajo el lema inglés va una nota que explica el nombre. En español no hace falta.
- El botón de idioma está solo en la portada y en el cartel de espera. En `/` manda lo último elegido; si no hay nada, español, salvo que el navegador pida inglés y ninguna lengua de España.
- Cambiar de idioma no toca la partida, el tiempo ni la racha.
- El README también está en los dos idiomas (`README.md` y `README.en.md`): se cambian a la vez.

## Fase 2

- Pensada primero para móvil: casillas de 44 px como mínimo y sin scroll horizontal (probado desde 320 px).
- Estética de botica de 1890: etiquetas de frasco y papel viejo, siempre legible.
- Tutorial opcional con el caso de doña Remedios. Cada paso tiene que deducirse de las pistas ya leídas; lo vigila `tests/tutorial.test.ts`.
- La primera vez (ni tutorial terminado ni caso abierto), en la portada del caso manda «Aprender a jugar (2 minutos)» y «Ya sé jugar: abrir el caso» va de segundo. Después, la portada normal. El dato es `iniciado`, en `localStorage` junto a la partida. Los rótulos se deciden en `src/ui/portada.ts`.
- Al terminar el tutorial desde la portada, el botón principal lleva al caso; antes del estreno se vuelve al cartel, y también cuenta como terminado. Salir a medias no cuenta.
- Al poner un ✓ se tacha solo el resto de su fila y su columna.
- Cuadrícula con casillas vacía / ✗ / ✓ y pistas tachables.
- Ficha con los síntomas de cada veneno, y los rasgos de sospechosos y lugares que usan las pistas.
- Acusación final con la explicación del caso.
- Progreso y racha en `localStorage`, solo a través de `src/ui/guardado.ts`. Cada caso cuenta una vez; lo leído se valida siempre; sin almacenamiento, el juego funciona igual.
- La racha se rompe al saltarse un día o ver la solución (con confirmación). Fallar no la rompe.
- El tiempo solo cuenta con el caso abierto y a la vista.
- Antes del 1 de enero de 2027 (hora de Madrid) solo se ve el cartel de «Abrimos el 1 de enero», con el tutorial y los ensayos. No se genera ningún caso diario. En desarrollo, `?dia=2027-01-01` abre el juego.
- Botón de compartir sin spoilers, con este formato exacto y, en la línea siguiente, la dirección de la web:
  `Mano de Santo #1: resuelto en 3:40, a la primera 💀`
  `Mano de Santo #1: resuelto en 3:40, con 2 acusaciones fallidas 💀` (en singular, «con 1 acusación fallida»)
- En inglés, con la dirección de `/en/`: `solved in 3:40, at the first attempt 💀`, `with 1 failed accusation`, `with 2 failed accusations`.
- Repetir una acusación ya fallada no suma otro fallo, tampoco tras recargar: se avisa con «Eso ya se lo dijo al juez.»
- En Acusar se ven los ✓ del jugador; en pantallas anchas, la cuadrícula entera.
