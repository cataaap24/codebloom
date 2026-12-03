<h1 align="center">CodeBloom</h1>

<p align="center">
  Un organizador para tus cursos de programación donde cada curso que terminas se vuelve una flor.
  <br />
  <a href="https://cataaap24.github.io/codebloom/"><strong>Abrir CodeBloom</strong></a>
</p>

![Página de inicio de CodeBloom](docs/screenshots/landing.webp)

Llevar la cuenta de los cursos que uno empieza (y de los que de verdad termina) se vuelve una lista larga y aburrida. CodeBloom guarda lo mismo que guardaría cualquier gestor de cursos: progreso, tareas, notas, horas de estudio. Pero además, al marcar un curso como completado, aparece una flor nueva en tu jardín con el nombre del curso. Con el tiempo el jardín crece, se llena de detalles y termina siendo un registro visual de todo lo que aprendiste.

No hay que crear cuenta. Entras, escribes tu nombre y empiezas; los datos se quedan en tu navegador.

## El jardín

![El jardín pasando por amanecer, día, atardecer y noche](docs/screenshots/jardin-horas.webp)

Algunas cosas que puedes hacer ahí:

- **Cambiar la hora del día.** Empieza con la hora real, y puedes pasarlo a amanecer, día, atardecer o noche. De día hay nubes, pétalos cayendo y mariposas; de noche salen las estrellas, la luna y las luciérnagas.
- **Tocar una flor** para abrir su carta: especie, fecha en que floreció, cuántos días tardó desde que empezaste el curso y cuántas horas le dedicaste.
- **Ver crecer los brotes.** Los cursos que todavía estás haciendo aparecen como brotes, y su altura sigue el porcentaje de avance. Desde el 60% ya tienen botón.
- **Tocar el pasto**, que suelta unos pétalos. No sirve para nada, pero es lindo.

![El jardín de noche, con faroles y luciérnagas](docs/screenshots/jardin-noche.webp)

### Cartas y rarezas

<img src="docs/screenshots/carta.webp" alt="Carta legendaria de un curso de Algoritmos en JavaScript" width="340" align="right" />

Cada flor tiene su carta, con un brillo holográfico que se mueve con el cursor. La rareza depende de las horas de estudio que registraste en ese curso:

| Rareza     | Horas de estudio |
| ---------- | ---------------- |
| Común      | menos de 6       |
| Rara       | de 6 a 19        |
| Legendaria | 20 o más         |

La idea es que la flor diga algo de cuánto te costó ese curso, no solo que lo terminaste.

<br clear="right" />

### Niveles

El jardín sube de nivel según cuántas flores tiene, y en cada paso aparece algo nuevo en la escena:

| Flores | Nivel             | Se desbloquea   |
| ------ | ----------------- | --------------- |
| 1      | Primer brote      | mariposas       |
| 2      |                   | cerca de madera |
| 3      | Jardín en flor    | estanque        |
| 6      | Jardín encantado  | faroles         |
| 10     | Jardín legendario | arcoíris        |

### Herbario y jardín compartido

Hay seis especies (rosa, glicina, durazno, nomeolvides, girasol y menta). El herbario muestra cuáles ya descubriste y deja las demás como siluetas.

![Herbario con cuatro especies descubiertas y dos por descubrir](docs/screenshots/herbario.webp)

Con el botón **Compartir** se copia un enlace a una versión pública de tu jardín, con las flores y sus cartas. Como no hay servidor, el jardín viaja dentro del mismo enlace.

## El resto de la app

| | |
| --- | --- |
| ![Inicio](docs/screenshots/dashboard.webp) | ![Cursos](docs/screenshots/cursos.webp) |
| **Inicio.** Racha, horas, cursos en marcha y lo que tienes pendiente. Las tareas se completan desde ahí mismo. | **Cursos.** Progreso, categoría, horas y enlace. En la versión con servidor, al pegar el enlace intenta traer el título y la descripción. |
| ![Notas y snippets](docs/screenshots/notas.webp) | ![Progreso](docs/screenshots/progreso.webp) |
| **Notas y snippets.** Para guardar código que no quieres volver a buscar. | **Progreso.** Las horas y la racha salen de las sesiones de estudio que registras. |

También hay un calendario semanal y una lista de tareas con prioridad, fecha límite y etiqueta (curso, proyecto o práctica).

### En el celular

![CodeBloom en el celular: inicio, jardín de noche y una carta](docs/screenshots/movil.webp)

## Cómo está hecho

React 19, TypeScript, Tailwind CSS 4 y tRPC en el frontend; Express, MySQL y Drizzle en el backend. El jardín es un SVG armado con componentes de React y animado con CSS y SMIL; no usa imágenes.

El proyecto funciona de dos maneras:

| Modo         | Comando          | Dónde viven los datos        | Cuentas             |
| ------------ | ---------------- | ---------------------------- | ------------------- |
| **Local**    | `pnpm dev:local` | `localStorage` del navegador | no, solo tu nombre  |
| **Servidor** | `pnpm dev`       | MySQL                        | correo y contraseña |

La versión publicada en GitHub Pages es la local. Las dos usan **los mismos routers de tRPC**: en el modo local, Vite reemplaza `server/db.ts` por `client/src/lib/localDb.ts`, y un link de tRPC propio (`client/src/lib/localLink.ts`) ejecuta los routers dentro del navegador. Así las validaciones y las reglas (crear la flor, el logro, sumar horas al curso) son las mismas en las dos versiones.

## Correrlo en tu computador

Necesitas Node.js 20 o más y pnpm.

```bash
git clone https://github.com/cataaap24/codebloom.git
cd codebloom
pnpm install
pnpm dev:local        # http://localhost:5173
```

Para la versión con servidor también necesitas MySQL 8 (o MariaDB 10.5+):

```bash
cp .env.example .env  # pon DATABASE_URL y JWT_SECRET
pnpm db:migrate
pnpm dev              # http://localhost:3000
```

Otros comandos: `pnpm test`, `pnpm check` (TypeScript), `pnpm build:pages` (sitio estático en `dist/public`) y `pnpm build` + `pnpm start` (servidor).

Cada push a `main` corre las pruebas y publica el sitio en GitHub Pages con `.github/workflows/pages.yml`.

## Estructura

```
client/src/
  pages/        Home, Login, Dashboard, Courses, Tasks, Calendar, Notes, Stats, Garden, PublicGarden
  components/   GardenScene (la escena), FlowerCard (las cartas), Bloom (flores y fondo), AppLayout, ui/
  lib/          localDb y localLink (modo local), gardenLevels, sharedGarden
server/
  _core/        Express, autenticación, JWT, tRPC
  routers.ts    routers de tRPC
  db.ts         consultas con Drizzle
drizzle/        esquema y migraciones
```

## Licencia

MIT. Hecho por [Catalina Pineda](https://github.com/cataaap24).
