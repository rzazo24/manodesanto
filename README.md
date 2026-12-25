# Mano de Santo

**Español** · [English](README.en.md)

*Agítese antes de matar.*

[![Un frasco azul de botica con la etiqueta «Mano de Santo. Agítese antes de matar»](public/compartir.jpg)](https://manodesanto.vercel.app)

Juego diario de deducción, en español y en inglés. Botica de Madrid, 1890: cada día aparece un cadáver, y hay tres sospechosos, tres venenos y tres lugares. Averigüe quién fue, con qué y dónde.

**[Jugar en manodesanto.vercel.app](https://manodesanto.vercel.app)**. El primer caso sale el 1 de enero de 2027; hasta entonces se puede practicar con el tutorial y tres casos de ensayo.

## Cómo se juega

- A cada sospechoso le corresponden un veneno y un lugar distintos. Solo uno es el culpable.
- Hay cuatro pistas y un informe forense. Con ellas se rellena la cuadrícula: ✗ para descartar, ✓ para confirmar.
- Todo se deduce y nada se adivina: cada caso tiene una única solución y nunca obliga a probar suerte.
- El caso es el mismo para todo el mundo y cambia a medianoche, hora de Madrid.
- Se puede jugar en español o en inglés: el idioma se cambia desde la portada.
- Se juega en el navegador, sin cuenta. El progreso y la racha se guardan en el propio dispositivo.

![La cuadrícula a medio resolver, con ✗ y ✓, junto a las cuatro pistas y el informe forense](docs/captura.png)

*Un caso de prueba a medio resolver.*

## Instalarlo

Es una aplicación web (PWA): se puede instalar en el móvil o en el ordenador, sin pasar por ninguna tienda. Se abre a pantalla completa y, tras la primera visita, funciona sin conexión.

- **Android y ordenador (Chrome o Edge):** botón «Instalar» de la portada.
- **iPhone y iPad:** en Safari, **Compartir → Añadir a pantalla de inicio**. La racha de la aplicación es independiente de la de Safari, así que conviene elegir una de las dos.

## Por dentro

Vite y TypeScript, sin backend ni dependencias de ejecución.

- **Generador:** crea cada caso a partir de la fecha y una semilla. Descarta los que tienen pistas redundantes, delatan al culpable demasiado pronto o se parecen al del día anterior.
- **Dos comprobaciones independientes:** una prueba todas las combinaciones para confirmar que la solución es única; la otra resuelve el caso paso a paso, como una persona. De esos pasos sale la explicación final.
- **Dos idiomas:** el caso se genera en español y se vuelve a contar en inglés, con los mismos datos y la misma solución.
- **Tests:** revisan 1.000 días seguidos, y también que las pistas en inglés digan lo mismo que las españolas.

La lógica está en [`src/logica`](src/logica) y la interfaz, en [`src/ui`](src/ui).

## En su ordenador

Probado con Node 24.

```sh
git clone https://github.com/rzazo24/manodesanto.git
cd manodesanto
npm install
npm run dev
```

Antes del estreno verá el cartel de espera. Para jugar un día concreto, añada la fecha a la dirección: `http://localhost:5173/?dia=2027-01-01`.

| Comando | Qué hace |
| --- | --- |
| `npm test` | Pasa todos los tests |
| `npm run casos -- 2027-01-01 3` | Escribe tres casos de prueba, con solución y pasos |
| `npm run build` | Genera la web en `dist/` |

Los casos que se ven en local son de prueba: los de la web salen de una semilla que no está en el repositorio, así que aquí no hay soluciones que destripar. Para compilar hace falta una semilla propia, con cualquier texto, en `.env.local`:

```
VITE_SEMILLA=cualquier-texto
```

## Créditos y licencia

Textos y personajes originales; cualquier parecido con difuntos reales es mala suerte.

El proyecto se publica con [licencia MIT](LICENSE). Las tipografías tienen la suya: son Abril Fatface, Old Standard TT y Sofia Sans Extra Condensed, con licencia OFL (en [`public/fuentes`](public/fuentes)).
