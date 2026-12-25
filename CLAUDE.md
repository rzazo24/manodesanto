# Mano de Santo

Juego diario de deducción en español. Lema: **«Agítese antes de matar»**.
Ambientación: una botica de Madrid en 1890, con humor negro.

## Fases (no saltárselas)

1. **Fase 1: solo lógica, sin interfaz.** Termina enseñando 3 casos en texto. Ahí se para.
2. **Fase 2: interfaz.** No se empieza, ni se adelanta código suyo, hasta que el usuario apruebe la fase 1 de forma explícita.

Estado actual: **fase 1 terminada, pendiente de que el usuario la apruebe. La fase 2 no está aprobada.** Actualiza esta línea al cambiar de fase.

## Stack

- Vite + TypeScript estricto. Sin backend. Despliegue estático en Vercel.
- Repo: https://github.com/rzazo24/manodesanto
- Antes de añadir una dependencia de ejecución, pregunta.

## Reglas del caso

- 3 sospechosos, 3 venenos y 3 lugares. Sin repetir: a cada sospechoso le corresponden un veneno y un lugar distintos.
- Un único culpable. La acusación es sospechoso + veneno + lugar.
- El mismo caso para todo el mundo según la fecha de **Europe/Madrid**, nunca la hora local ni UTC.
- Solución única garantizada.
- El caso se resuelve entero con deducciones humanas. Si obliga a probar hipótesis («supongamos que…»), se descarta.
- Caso #1: 1 de enero de 2027. Se puede cambiar solo hasta que se publique.

## Reglas de dificultad

- 4 pistas lógicas más 1 forense, siempre.
- Como máximo una pista que dé una ✓ directa: la que, aplicada sola a una cuadrícula vacía, ya coloca un ✓.
- Se resuelve encadenando deducciones, sin probar hipótesis. Encadenar es cruzar cuadrículas: si dos de las tres se completan por separado, el caso se descarta.
- Ninguna pista puede dar por sí sola la ✓ que, junto con la forense, delata al culpable.
- Ninguna pista redundante, ni entera ni a medias: al quitar cualquier dato de cualquier pista tiene que haber más de una solución.
- La pista forense alterna según el número de caso: impar, **síntomas** (revelan el veneno); par, **lugar de la muerte**.
- La referencia de dificultad es el caso de Anselmo, Remedios y Casilda, en `tests/referencia.test.ts`.

## Reglas del código de lógica

- La lógica es pura: no toca DOM, `localStorage`, red ni reloj. La fecha entra como parámetro.
- Prohibido `Math.random()`. Solo el generador con semilla del proyecto, con operaciones enteras para que dé lo mismo en cualquier navegador.
- El solver humano y la comprobación de solución única son implementaciones independientes: una vigila a la otra.
- El solver devuelve los pasos que ha dado, no solo el resultado. La explicación del caso sale de esos pasos.
- Una vez publicado el juego, un caso ya jugado no puede cambiar. Tocar textos, el orden de los catálogos o el generador puede alterar casos pasados.

## Comandos

- `npm test`: todos los tests.
- `npm run tipos`: comprobación de tipos.
- `npm run casos -- 2027-01-01 3`: imprime 3 casos en texto desde esa fecha, con solución y pasos.

## Tests obligatorios

- El caso de referencia (Anselmo, Remedios, Casilda), con su solución y las reglas de dificultad.
- El caso de Virtudes, Práxedes y Escolástica: solo como segundo test de solución única. Da dos ✓ directas, así que no vale como referencia de dificultad.
- 1.000 fechas seguidas: solución única, resoluble sin hipótesis, sin pistas redundantes y reproducible.
- No se relaja un test para que pase: se arregla el generador.

## Textos

- Todo lo que ve el jugador va en español de España, con ortografía cuidada.
- Textos y personajes originales. Nada copiado ni calcado de otros juegos, y sin personas reales.
- Humor negro seco, de esquela y prospecto. La gracia nunca puede volver ambigua una pista: la lógica manda sobre el chiste.
- Coherencia con 1890: ni objetos, ni marcas, ni expresiones posteriores.

## Fase 2 (cuando se apruebe)

- Pensada primero para móvil.
- Cuadrícula con casillas vacía / ✗ / ✓ y pistas tachables.
- Ficha con los síntomas de cada veneno, y los rasgos de sospechosos y lugares que usan las pistas.
- Acusación final con la explicación del caso.
- Progreso y racha en `localStorage`.
- Botón de compartir sin spoilers, con este formato exacto:
  `Mano de Santo #12: caso resuelto en 3:40 💀`
